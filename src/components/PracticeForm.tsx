import { Loader2 } from 'lucide-react';
import { AudioRecorder } from './AudioRecorder';

interface PracticeFormProps {
  onAnalyze: () => void;
  isAnalyzing: boolean;
  isModelReady: boolean;
  isRecording: boolean;
  recordingTime: number;
  hasRecording: boolean;
  onStartRecording: () => void;
  onStopRecording: () => void;
}

export const PracticeForm = ({
  onAnalyze,
  isAnalyzing,
  isModelReady,
  isRecording,
  recordingTime,
  hasRecording,
  onStartRecording,
  onStopRecording
}: PracticeFormProps) => {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasRecording) {
      alert('Por favor, graba un discurso antes de analizar.');
      return;
    }
    onAnalyze();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 -mt-8 relative z-10">
      <div className="bg-white rounded-xl shadow-xl p-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Practica tu Presentación</h2>

        {!isModelReady && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-3">
            <Loader2 className="animate-spin text-blue-600" size={20} />
            <p className="text-blue-800">Entrenando el modelo de IA...</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <AudioRecorder
            isRecording={isRecording}
            recordingTime={recordingTime}
            onStartRecording={onStartRecording}
            onStopRecording={onStopRecording}
            hasRecording={hasRecording}
          />

          <button
            type="submit"
            disabled={isAnalyzing || !isModelReady || !hasRecording || isRecording}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Analizando...
              </>
            ) : (
              'Analizar mi voz'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
