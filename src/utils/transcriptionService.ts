const MULETILLAS_LIST = [
  'este',
  'pues',
  'o sea',
  'mmm',
  'eh',
  'como que',
  'sabes',
  'tipo',
  'algo así',
  'entonces',
  'bueno'
];

interface MuletillasDetection {
  total: number;
  detalle: { [muletilla: string]: number };
  transcripcion: string;
}

export const detectarMuletillas = (transcripcion: string): MuletillasDetection => {
  const detalle: { [muletilla: string]: number } = {};
  let total = 0;

  const textoNormalizado = transcripcion.toLowerCase();

  const muletillasOrdenadas = [...MULETILLAS_LIST].sort((a, b) => b.length - a.length);

  for (const muletilla of muletillasOrdenadas) {
    const patron = new RegExp(`\\b${muletilla.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
    const coincidencias = textoNormalizado.match(patron);

    if (coincidencias && coincidencias.length > 0) {
      detalle[muletilla] = coincidencias.length;
      total += coincidencias.length;
    }
  }

  return {
    total,
    detalle,
    transcripcion
  };
};

export const transcribeAudio = async (audioBlob: Blob): Promise<string> => {
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Supabase configuration not found');
  }

  const formData = new FormData();
  formData.append('audio', audioBlob, 'recording.webm');

  const response = await fetch(`${supabaseUrl}/functions/v1/transcribe-audio`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${supabaseAnonKey}`,
    },
    body: formData
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(errorData.error || 'Transcription failed');
  }

  const data = await response.json();
  return data.transcription;
};

interface FlaskAnalysisResponse {
  ok: boolean;
  transcripcion: string;
  muletillas: {
    total: number;
    detalle: { [muletilla: string]: number };
  };
  analisis: {
    puntaje_claridad: number;
    resumen: string;
    comentarios: string[];
    palabras_totales: number;
    muletillas_totales: number;
    densidad_muletillas: number;
  };
  error?: string;
}

export const analyzeAudioWithFlask = async (audioBlob: Blob): Promise<FlaskAnalysisResponse> => {
  const flaskUrl = import.meta.env.VITE_FLASK_URL || 'http://localhost:5000';

  const formData = new FormData();
  formData.append('audio', audioBlob, 'recording.webm');

  const response = await fetch(`${flaskUrl}/analyze_audio`, {
    method: 'POST',
    body: formData
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(errorData.error || 'Analysis failed');
  }

  const data = await response.json();

  if (!data.ok) {
    throw new Error(data.error || 'Analysis failed');
  }

  return data;
};
