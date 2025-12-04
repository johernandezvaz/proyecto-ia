import { AudioFeatures } from '../types/analysis';

const SILENCE_THRESHOLD = 0.03;
const MIN_PAUSE_DURATION_SECONDS = 0.4;
const FRAME_RATE = 60;
const MAX_RMS_REFERENCE = 0.5;

export const extractAudioFeatures = (
  audioRmsHistory: number[],
  durationSeconds: number
): AudioFeatures => {
  if (audioRmsHistory.length === 0) {
    return {
      durationSeconds: 0,
      normalizedRms: 0,
      speechRatio: 0,
      numPauses: 0,
      avgPauseSeconds: 0
    };
  }

  const avgRms = audioRmsHistory.reduce((sum, val) => sum + val, 0) / audioRmsHistory.length;
  const normalizedRms = Math.min(avgRms / MAX_RMS_REFERENCE, 1);

  let silenceFrames = 0;
  let speechFrames = 0;
  const pauses: number[] = [];
  let currentPauseFrames = 0;

  for (let i = 0; i < audioRmsHistory.length; i++) {
    if (audioRmsHistory[i] < SILENCE_THRESHOLD) {
      silenceFrames++;
      currentPauseFrames++;
    } else {
      speechFrames++;
      if (currentPauseFrames > 0) {
        const pauseDuration = currentPauseFrames / FRAME_RATE;
        if (pauseDuration >= MIN_PAUSE_DURATION_SECONDS) {
          pauses.push(pauseDuration);
        }
        currentPauseFrames = 0;
      }
    }
  }

  if (currentPauseFrames > 0) {
    const pauseDuration = currentPauseFrames / FRAME_RATE;
    if (pauseDuration >= MIN_PAUSE_DURATION_SECONDS) {
      pauses.push(pauseDuration);
    }
  }

  const totalFrames = audioRmsHistory.length;
  const speechRatio = speechFrames / totalFrames;
  const numPauses = pauses.length;
  const avgPauseSeconds = pauses.length > 0
    ? pauses.reduce((sum, val) => sum + val, 0) / pauses.length
    : 0;

  return {
    durationSeconds,
    normalizedRms,
    speechRatio,
    numPauses,
    avgPauseSeconds
  };
};

export const classifyVolumeFromRms = (normalizedRms: number): string => {
  if (normalizedRms < 0.3) return 'Bajo';
  if (normalizedRms < 0.7) return 'Medio';
  return 'Alto';
};

export const classifyAudioConfidence = (confidence: number): string => {
  if (confidence < 0.33) return 'Voz muy nerviosa';
  if (confidence < 0.66) return 'Voz algo nerviosa';
  return 'Voz relativamente confiada';
};

export const normalizeAudioFeaturesForModel = (features: AudioFeatures): number[] => {
  const normalizedNumPauses = Math.min(features.numPauses / 10, 1);
  const normalizedAvgPauseSeconds = Math.min(features.avgPauseSeconds / 3, 1);

  return [
    features.normalizedRms,
    features.speechRatio,
    normalizedNumPauses,
    normalizedAvgPauseSeconds
  ];
};
