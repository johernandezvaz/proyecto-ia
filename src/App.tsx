import { useState, useEffect, useRef } from 'react';
import * as tf from '@tensorflow/tfjs';
import { Header } from './components/Header';
import { PracticeForm } from './components/PracticeForm';
import { AudioResultsSection } from './components/AudioResultsSection';
import { createAndTrainAudioModel } from './utils/audioModelTrainer';
import { extractAudioFeatures, classifyVolumeFromRms, classifyAudioConfidence, normalizeAudioFeaturesForModel } from './utils/audioAnalysis';
import { generateAudioRecommendations } from './utils/audioRecommendations';
import { analyzeAudioWithFlask } from './utils/transcriptionService';
import { useAudioRecorder } from './hooks/useAudioRecorder';
import { AudioAnalysisResult } from './types/analysis';

function App() {
  const [isModelReady, setIsModelReady] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AudioAnalysisResult | null>(null);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const modelRef = useRef<tf.LayersModel | null>(null);

  const {
    isRecording,
    recordingTime,
    audioRmsHistory,
    audioBlob,
    startRecording,
    stopRecording,
  } = useAudioRecorder();

  useEffect(() => {
    const initModel = async () => {
      try {
        const trainedModel = await createAndTrainAudioModel();
        modelRef.current = trainedModel;
        setIsModelReady(true);
      } catch (error) {
        console.error('Error al entrenar el modelo:', error);
      }
    };

    initModel();

    return () => {
      if (modelRef.current) {
        modelRef.current.dispose();
      }
    };
  }, []);

  const handleAnalyze = async () => {
    if (!modelRef.current || !isModelReady || audioRmsHistory.length === 0) {
      alert('Por favor, graba un discurso antes de analizar.');
      return;
    }

    setIsAnalyzing(true);

    await new Promise(resolve => setTimeout(resolve, 500));

    try {
      const audioFeatures = extractAudioFeatures(audioRmsHistory, recordingTime);

      const normalizedFeatures = normalizeAudioFeaturesForModel(audioFeatures);

      const inputTensor = tf.tensor2d([normalizedFeatures]);
      const prediction = modelRef.current.predict(inputTensor) as tf.Tensor;
      const confidence = (await prediction.data())[0];

      inputTensor.dispose();
      prediction.dispose();

      const volumeLevel = classifyVolumeFromRms(audioFeatures.normalizedRms);

      const analysisResult: AudioAnalysisResult = {
        confidence,
        confidenceLabel: classifyAudioConfidence(confidence),
        durationSeconds: audioFeatures.durationSeconds,
        volumeLevel,
        numPauses: audioFeatures.numPauses,
        avgPauseSeconds: audioFeatures.avgPauseSeconds,
        speechRatio: audioFeatures.speechRatio
      };

      if (audioBlob) {
        try {
          const flaskResponse = await analyzeAudioWithFlask(audioBlob);
          analysisResult.transcription = flaskResponse.transcripcion;
          analysisResult.muletillasDetection = {
            total: flaskResponse.muletillas.total,
            detalle: flaskResponse.muletillas.detalle,
            transcripcion: flaskResponse.transcripcion
          };
          analysisResult.flaskAnalysis = flaskResponse.analisis;
        } catch (error) {
          console.error('Error al analizar con Flask:', error);
        }
      }

      const recs = generateAudioRecommendations(analysisResult);

      if (analysisResult.muletillasDetection && analysisResult.muletillasDetection.total > 0) {
        const topMuletillas = Object.entries(analysisResult.muletillasDetection.detalle)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3);

        if (analysisResult.muletillasDetection.total >= 10) {
          recs.push('Se detectaron muchas muletillas en tu discurso. Practica hacer pausas en silencio.');
        }

        for (const [muletilla, cantidad] of topMuletillas) {
          if (cantidad >= 3) {
            recs.push(`Reduce el uso de "${muletilla}" (detectado ${cantidad} veces).`);
          }
        }
      }

      setResult(analysisResult);
      setRecommendations(recs);
    } catch (error) {
      console.error('Error al analizar:', error);
      alert('Ocurrió un error al analizar el audio. Por favor, intenta de nuevo.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100">
      <Header />
      <PracticeForm
        onAnalyze={handleAnalyze}
        isAnalyzing={isAnalyzing}
        isModelReady={isModelReady}
        isRecording={isRecording}
        recordingTime={recordingTime}
        hasRecording={audioRmsHistory.length > 0}
        onStartRecording={startRecording}
        onStopRecording={stopRecording}
      />
      {result && recommendations && (
        <AudioResultsSection result={result} recommendations={recommendations} />
      )}
    </div>
  );
}

export default App;
