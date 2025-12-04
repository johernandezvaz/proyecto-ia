import { AudioAnalysisResult } from '../types/analysis';

export const generateAudioRecommendations = (result: AudioAnalysisResult): string[] => {
  const recommendations: string[] = [];

  if (result.confidenceLabel === 'Voz muy nerviosa') {
    recommendations.push('Tu voz suena nerviosa. Practica técnicas de respiración profunda antes de hablar. Inhala durante 4 segundos, mantén 4 segundos y exhala durante 4 segundos.');
    recommendations.push('Repite tu discurso varias veces hasta sentirte cómodo con el contenido. La familiaridad genera confianza.');
  }

  if (result.confidenceLabel === 'Voz algo nerviosa') {
    recommendations.push('Tu voz muestra algunos signos de nerviosismo. Enfócate en controlar tu respiración y mantener un ritmo constante.');
    recommendations.push('Practica frente a un espejo o grábate para identificar áreas de mejora específicas.');
  }

  if (result.numPauses < 2 && result.speechRatio > 0.85) {
    recommendations.push('Hablas sin hacer pausas suficientes. Agrega pausas intencionales después de ideas importantes para dar tiempo al público de procesar la información.');
    recommendations.push('Las pausas estratégicas te ayudarán a respirar mejor y a proyectar más confianza.');
  }

  if (result.numPauses > 8 || result.avgPauseSeconds > 2) {
    recommendations.push('Haces demasiadas pausas largas. Intenta reducir los silencios y mantener un flujo más constante en tu discurso.');
    recommendations.push('Practica la transición entre ideas para evitar pausas incómodas. Usa conectores como "además", "por otro lado", o "en conclusión".');
  }

  if (result.volumeLevel === 'Bajo') {
    recommendations.push('Tu volumen es bajo. Proyecta tu voz como si estuvieras hablando con alguien al fondo de la sala.');
    recommendations.push('Practica ejercicios de proyección vocal: habla desde el diafragma, no desde la garganta.');
  }

  if (result.volumeLevel === 'Alto') {
    recommendations.push('Tu volumen es muy alto. No necesitas gritar para ser escuchado. Baja ligeramente la intensidad para sonar más natural y controlado.');
  }

  if (result.durationSeconds < 30) {
    recommendations.push('Tu grabación fue muy corta. Para un análisis más preciso, intenta grabar un discurso de al menos 1-2 minutos.');
  }

  if (result.confidence > 0.7 && result.volumeLevel === 'Medio' && result.numPauses >= 3 && result.numPauses <= 8) {
    recommendations.push('¡Excelente trabajo! Tu voz se percibe relativamente confiada. El volumen es adecuado y las pausas están bien distribuidas.');
    recommendations.push('Sigue practicando para mantener y mejorar tu desempeño. Considera grabar presentaciones completas para perfeccionar tu técnica.');
  }

  if (recommendations.length === 0) {
    recommendations.push('Tu voz muestra buenas características. Continúa practicando y refinando tu técnica de presentación.');
  }

  return recommendations;
};
