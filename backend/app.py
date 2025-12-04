from flask import Flask, request, jsonify
from flask_cors import CORS
import speech_recognition as sr
import tempfile
import os
import re
from pydub import AudioSegment

app = Flask(__name__)
CORS(app)

MULETILLAS = ["este", "pues", "o sea", "mmm", "eh", "como que", "sabes", "tipo", "algo así", "entonces", "bueno"]

def detectar_muletillas(texto):
    detalle = {}
    total = 0
    texto_lower = texto.lower()

    muletillas_ordenadas = sorted(MULETILLAS, key=len, reverse=True)

    for muletilla in muletillas_ordenadas:
        patron = r'\b' + re.escape(muletilla) + r'\b'
        coincidencias = re.findall(patron, texto_lower)
        cantidad = len(coincidencias)

        if cantidad > 0:
            detalle[muletilla] = cantidad
            total += cantidad

    return {
        "total": total,
        "detalle": detalle
    }

def analizar_discurso(transcripcion, muletillas_info):
    palabras = transcripcion.split()
    palabras_totales = len(palabras)
    muletillas_totales = muletillas_info["total"]

    if palabras_totales == 0:
        densidad_muletillas = 0
    else:
        densidad_muletillas = round((muletillas_totales / palabras_totales) * 100, 2)

    puntaje_claridad = 100

    if densidad_muletillas > 15:
        puntaje_claridad -= 40
    elif densidad_muletillas > 10:
        puntaje_claridad -= 30
    elif densidad_muletillas > 5:
        puntaje_claridad -= 20
    elif densidad_muletillas > 2:
        puntaje_claridad -= 10

    if palabras_totales < 20:
        puntaje_claridad -= 15

    puntaje_claridad = max(0, min(100, puntaje_claridad))

    comentarios = []

    if muletillas_totales == 0:
        resumen = "Excelente discurso sin muletillas detectadas."
        comentarios.append("¡Perfecto! No se detectaron muletillas en tu discurso.")
    elif densidad_muletillas < 2:
        resumen = "Muy buen discurso con muy pocas muletillas."
        comentarios.append("Tu discurso es claro y tiene muy pocas muletillas.")
    elif densidad_muletillas < 5:
        resumen = "Buen discurso con algunas muletillas menores."
        comentarios.append("Tienes un buen nivel de claridad, pero puedes reducir algunas muletillas.")
    elif densidad_muletillas < 10:
        resumen = "Discurso aceptable pero con bastantes muletillas."
        comentarios.append("Se detectaron varias muletillas que afectan la fluidez de tu discurso.")
    else:
        resumen = "Discurso con muchas muletillas que afectan la claridad."
        comentarios.append("Hay un uso excesivo de muletillas. Practica hacer pausas en silencio.")

    if muletillas_info["detalle"]:
        top_muletillas = sorted(muletillas_info["detalle"].items(), key=lambda x: x[1], reverse=True)[:3]
        for muletilla, cantidad in top_muletillas:
            if cantidad >= 3:
                comentarios.append(f"Reduce el uso de '{muletilla}' (usado {cantidad} veces).")

    if palabras_totales < 20:
        comentarios.append("Tu discurso fue muy corto. Practica con discursos más largos para mejor análisis.")
    elif palabras_totales > 200:
        comentarios.append("Excelente duración del discurso. Mantén esa extensión para practicar.")

    if puntaje_claridad >= 80:
        comentarios.append("¡Sigue así! Tu claridad es excelente.")
    elif puntaje_claridad < 50:
        comentarios.append("Concéntrate en reducir las palabras de relleno y hacer pausas conscientes.")

    return {
        "puntaje_claridad": puntaje_claridad,
        "resumen": resumen,
        "comentarios": comentarios[:4],
        "palabras_totales": palabras_totales,
        "muletillas_totales": muletillas_totales,
        "densidad_muletillas": densidad_muletillas
    }

@app.route('/analyze_audio', methods=['POST'])
def analyze_audio():
    try:
        if 'audio' not in request.files:
            return jsonify({
                "ok": False,
                "error": "No se envió archivo de audio"
            }), 400

        audio_file = request.files['audio']

        with tempfile.NamedTemporaryFile(delete=False, suffix='.webm') as temp_webm:
            audio_file.save(temp_webm.name)
            temp_webm_path = temp_webm.name

        temp_wav_path = None

        try:
            audio = AudioSegment.from_file(temp_webm_path, format="webm")

            audio = audio.set_channels(1)
            audio = audio.set_frame_rate(16000)

            with tempfile.NamedTemporaryFile(delete=False, suffix='.wav') as temp_wav:
                temp_wav_path = temp_wav.name
                audio.export(temp_wav_path, format="wav")

            recognizer = sr.Recognizer()

            with sr.AudioFile(temp_wav_path) as source:
                recognizer.adjust_for_ambient_noise(source, duration=0.5)
                audio_data = recognizer.record(source)

            try:
                transcripcion = recognizer.recognize_google(audio_data, language="es-MX")
            except sr.UnknownValueError:
                return jsonify({
                    "ok": False,
                    "error": "No se pudo entender el audio. Intenta hablar más claro o más fuerte."
                }), 400
            except sr.RequestError as e:
                return jsonify({
                    "ok": False,
                    "error": f"Error con el servicio de reconocimiento: {str(e)}"
                }), 500

        finally:
            if os.path.exists(temp_webm_path):
                os.remove(temp_webm_path)
            if temp_wav_path and os.path.exists(temp_wav_path):
                os.remove(temp_wav_path)

        muletillas_info = detectar_muletillas(transcripcion)

        analisis = analizar_discurso(transcripcion, muletillas_info)

        return jsonify({
            "ok": True,
            "transcripcion": transcripcion,
            "muletillas": muletillas_info,
            "analisis": analisis
        })

    except Exception as e:
        return jsonify({
            "ok": False,
            "error": str(e)
        }), 500

@app.route('/health', methods=['GET'])
def health():
    return jsonify({"status": "ok"})

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
