import { AudioAnalysisResult } from '../types/analysis';
import { Clock, Volume2, Pause, Mic, Brain, AlertCircle } from 'lucide-react';

interface AudioResultsSectionProps {
  result: AudioAnalysisResult;
  recommendations: string[];
}

export const AudioResultsSection = ({ result, recommendations }: AudioResultsSectionProps) => {
  const getConfidenceColor = (label: string): string => {
    if (label.includes('relativamente confiada')) return 'text-green-700 bg-green-50 border-green-200';
    if (label.includes('algo nerviosa')) return 'text-yellow-700 bg-yellow-50 border-yellow-200';
    return 'text-red-700 bg-red-50 border-red-200';
  };

  const getVolumeColor = (label: string): string => {
    if (label === 'Medio') return 'text-green-700 bg-green-50 border-green-200';
    if (label === 'Bajo') return 'text-amber-700 bg-amber-50 border-amber-200';
    return 'text-blue-700 bg-blue-50 border-blue-200';
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className={`bg-white rounded-xl shadow-xl p-8 mb-6 border-2 ${getConfidenceColor(result.confidenceLabel)}`}>
        <div className="flex items-center gap-3 mb-4">
          <Brain size={32} />
          <h2 className="text-3xl font-bold">Nivel estimado de confianza según tu audio</h2>
        </div>
        <div className="text-center mt-6">
          <div className="text-6xl font-bold mb-2">
            {(result.confidence * 100).toFixed(1)}%
          </div>
          <div className="text-2xl font-semibold mb-4">
            {result.confidenceLabel}
          </div>
          <p className="text-sm text-gray-600 max-w-2xl mx-auto">
            El modelo de IA usa características extraídas directamente del audio (volumen, pausas, tiempo hablando) para estimar cómo de confiada suena tu voz.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-blue-200">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={24} className="text-blue-600" />
            <h3 className="text-lg font-semibold">Duración</h3>
          </div>
          <div className="text-3xl font-bold text-blue-600">
            {formatTime(result.durationSeconds)}
          </div>
          <div className="text-sm text-gray-600 mt-1">
            {result.durationSeconds.toFixed(1)}s totales
          </div>
        </div>

        <div className={`bg-white rounded-xl shadow-lg p-6 border-2 ${getVolumeColor(result.volumeLevel)}`}>
          <div className="flex items-center gap-2 mb-4">
            <Volume2 size={24} />
            <h3 className="text-lg font-semibold">Volumen</h3>
          </div>
          <div className="text-3xl font-bold mb-1">{result.volumeLevel}</div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-purple-200">
          <div className="flex items-center gap-2 mb-4">
            <Pause size={24} className="text-purple-600" />
            <h3 className="text-lg font-semibold">Pausas</h3>
          </div>
          <div className="text-3xl font-bold text-purple-600 mb-1">
            {result.numPauses}
          </div>
          <div className="text-sm text-gray-600">
            Promedio: {result.avgPauseSeconds.toFixed(2)}s
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-2 border-teal-200">
          <div className="flex items-center gap-2 mb-4">
            <Mic size={24} className="text-teal-600" />
            <h3 className="text-lg font-semibold">Tiempo hablando</h3>
          </div>
          <div className="text-3xl font-bold text-teal-600">
            {(result.speechRatio * 100).toFixed(0)}%
          </div>
          <div className="text-sm text-gray-600">del total</div>
        </div>
      </div>

      {result.transcription && (
        <div className="bg-white rounded-xl shadow-xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Transcripción</h2>
          <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
            <p className="text-gray-700 leading-relaxed">{result.transcription}</p>
          </div>
        </div>
      )}

      {result.muletillasDetection && result.muletillasDetection.total > 0 && (
        <div className="bg-white rounded-xl shadow-xl p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <AlertCircle size={28} className="text-orange-600" />
            <h2 className="text-2xl font-bold text-gray-800">Análisis de Muletillas (Auto-detectadas)</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-orange-50 rounded-lg p-6 border-2 border-orange-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Total de Muletillas</h3>
              <div className="text-5xl font-bold text-orange-600 mb-2">
                {result.muletillasDetection.total}
              </div>
              <p className="text-sm text-gray-600">
                Palabras de relleno detectadas en tu discurso
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-6 border-2 border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Muletillas más frecuentes</h3>
              <div className="space-y-2">
                {Object.entries(result.muletillasDetection.detalle)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 5)
                  .map(([palabra, cantidad]) => (
                    <div key={palabra} className="flex justify-between items-center">
                      <span className="font-medium text-gray-700">"{palabra}"</span>
                      <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-semibold">
                        {cantidad} {cantidad === 1 ? 'vez' : 'veces'}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <p className="text-sm text-blue-800">
              <strong>Nota:</strong> Las muletillas son palabras de relleno que usamos inconscientemente. Reducirlas hará que tu discurso suene más profesional y confiado.
            </p>
          </div>
        </div>
      )}

      {result.muletillas && result.muletillas.totalMuletillas > 0 && (
        <div className="bg-white rounded-xl shadow-xl p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <AlertCircle size={28} className="text-orange-600" />
            <h2 className="text-2xl font-bold text-gray-800">Análisis de Muletillas (Manual)</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-orange-50 rounded-lg p-6 border-2 border-orange-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Total de Muletillas</h3>
              <div className="text-5xl font-bold text-orange-600 mb-2">
                {result.muletillas.totalMuletillas}
              </div>
              <p className="text-sm text-gray-600">
                Palabras de relleno detectadas en tu discurso
              </p>
            </div>

            <div className="bg-gray-50 rounded-lg p-6 border-2 border-gray-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Muletillas más frecuentes</h3>
              <div className="space-y-2">
                {Object.entries(result.muletillas.muletillasPorPalabra)
                  .sort((a, b) => b[1] - a[1])
                  .slice(0, 5)
                  .map(([palabra, cantidad]) => (
                    <div key={palabra} className="flex justify-between items-center">
                      <span className="font-medium text-gray-700">"{palabra}"</span>
                      <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-sm font-semibold">
                        {cantidad} {cantidad === 1 ? 'vez' : 'veces'}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <p className="text-sm text-blue-800">
              <strong>Nota:</strong> Las muletillas son palabras de relleno que usamos inconscientemente. Reducirlas hará que tu discurso suene más profesional y confiado.
            </p>
          </div>
        </div>
      )}

      {result.flaskAnalysis && (
        <div className="bg-white rounded-xl shadow-xl p-8 mb-8">
          <div className="flex items-center gap-3 mb-6">
            <Brain size={28} className="text-blue-600" />
            <h2 className="text-2xl font-bold text-gray-800">Análisis de Claridad</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border-2 border-blue-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Puntaje de Claridad</h3>
              <div className="text-5xl font-bold text-blue-600 mb-2">
                {result.flaskAnalysis.puntaje_claridad}
              </div>
              <p className="text-sm text-gray-600">de 100 puntos</p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border-2 border-green-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Palabras Totales</h3>
              <div className="text-5xl font-bold text-green-600 mb-2">
                {result.flaskAnalysis.palabras_totales}
              </div>
              <p className="text-sm text-gray-600">palabras pronunciadas</p>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-6 border-2 border-orange-200">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Densidad de Muletillas</h3>
              <div className="text-5xl font-bold text-orange-600 mb-2">
                {result.flaskAnalysis.densidad_muletillas}%
              </div>
              <p className="text-sm text-gray-600">muletillas por palabra</p>
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-6 border border-blue-200 mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Resumen</h3>
            <p className="text-gray-700 leading-relaxed">{result.flaskAnalysis.resumen}</p>
          </div>

          <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Comentarios de Mejora</h3>
            <ul className="space-y-3">
              {result.flaskAnalysis.comentarios.map((comentario, index) => (
                <li key={index} className="flex gap-3">
                  <span className="text-blue-600 font-bold text-lg">•</span>
                  <p className="text-gray-700 leading-relaxed">{comentario}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-xl p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Recomendaciones de práctica</h2>
        <ul className="space-y-4">
          {recommendations.map((recommendation, index) => (
            <li key={index} className="flex gap-3">
              <span className="text-blue-600 font-bold text-lg">•</span>
              <p className="text-gray-700 leading-relaxed">{recommendation}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
