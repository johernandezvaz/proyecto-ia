export interface SpeechFeatures {
  wpm: number;
  fillerCount: number;
  volumeNumeric: number;
}

export interface AudioFeatures {
  durationSeconds: number;
  normalizedRms: number;
  speechRatio: number;
  numPauses: number;
  avgPauseSeconds: number;
}

export interface AnalysisResult {
  confidence: number;
  confidenceLabel: string;
  speedLabel: string;
  fillersLabel: string;
  volumeLabel: string;
  wpm: number | null;
}

export interface AudioAnalysisResult {
  confidence: number;
  confidenceLabel: string;
  durationSeconds: number;
  volumeLevel: string;
  numPauses: number;
  avgPauseSeconds: number;
  speechRatio: number;
  transcription?: string;
  muletillas?: {
    totalMuletillas: number;
    muletillasPorPalabra: { [muletilla: string]: number };
    textoOriginal: string;
    textoSinMuletillas: string;
    sugerenciasEnEspañol: string[];
  };
  muletillasDetection?: {
    total: number;
    detalle: { [muletilla: string]: number };
    transcripcion: string;
  };
  flaskAnalysis?: {
    puntaje_claridad: number;
    resumen: string;
    comentarios: string[];
    palabras_totales: number;
    muletillas_totales: number;
    densidad_muletillas: number;
  };
}
