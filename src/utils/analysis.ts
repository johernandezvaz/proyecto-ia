import * as tf from '@tensorflow/tfjs';
import { SpeechFeatures, AnalysisResult } from '../types/analysis';

export const countWords = (text: string): number => {
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
};

export const volumeToNumeric = (volume: string): number => {
  switch (volume) {
    case 'Bajo':
      return 0.2;
    case 'Alto':
      return 1.0;
    default:
      return 0.6;
  }
};

export const classifySpeed = (wpm: number | null): string => {
  if (wpm === null) return 'N/A';
  if (wpm < 110) return 'Lento';
  if (wpm <= 160) return 'Adecuado';
  return 'Rápido';
};

export const classifyFillers = (count: number): string => {
  if (count <= 3) return 'Pocas';
  if (count <= 8) return 'Moderadas';
  return 'Muchas';
};

export const classifyConfidence = (confidence: number): string => {
  if (confidence < 0.33) return 'Muy nervioso';
  if (confidence < 0.66) return 'Algo nervioso';
  return 'Confiado';
};

export const predictConfidence = async (
  model: tf.LayersModel,
  features: SpeechFeatures
): Promise<number> => {
  const inputTensor = tf.tensor2d([[features.wpm, features.fillerCount, features.volumeNumeric]]);
  const prediction = model.predict(inputTensor) as tf.Tensor;
  const value = (await prediction.data())[0];

  inputTensor.dispose();
  prediction.dispose();

  return value;
};

export const generateRecommendations = (result: AnalysisResult): string[] => {
  const recommendations: string[] = [];

  if (result.confidenceLabel === 'Muy nervioso' || result.confidenceLabel === 'Algo nervioso') {
    recommendations.push('Practica técnicas de respiración profunda antes de hablar. Repite tu discurso varias veces para ganar confianza.');
  }

  if (result.speedLabel === 'Rápido') {
    recommendations.push('Intenta marcar pausas entre frases. Lee más despacio y enfócate en articular claramente cada palabra.');
  }

  if (result.speedLabel === 'Lento') {
    recommendations.push('Practica con un metrónomo o marca un ritmo moderado. Intenta hablar de forma más dinámica para mantener la atención del público.');
  }

  if (result.fillersLabel === 'Muchas') {
    recommendations.push('Sé consciente de las muletillas que usas. Practica hacer pausas en silencio en lugar de usar muletillas como "eh", "um" o "este".');
  }

  if (result.volumeLabel === 'Bajo') {
    recommendations.push('Proyecta tu voz como si estuvieras hablando con alguien al fondo de la sala. Practica frente a un espejo para ganar presencia.');
  }

  if (result.volumeLabel === 'Alto') {
    recommendations.push('Controla la intensidad de tu voz. No necesitas gritar para ser escuchado. Baja ligeramente el volumen para sonar más natural.');
  }

  if (result.confidence > 0.7 && result.speedLabel === 'Adecuado' && result.fillersLabel === 'Pocas') {
    recommendations.push('¡Buen trabajo! Tu voz se percibe relativamente confiada. Sigue practicando para mantener y mejorar tu desempeño.');
  }

  if (recommendations.length === 0) {
    recommendations.push('Continúa practicando y refinando tu técnica de presentación.');
  }

  return recommendations;
};
