import { Mic, Square } from 'lucide-react';

interface AudioRecorderProps {
  isRecording: boolean;
  recordingTime: number;
  onStartRecording: () => void;
  onStopRecording: () => void;
  hasRecording: boolean;
}

export const AudioRecorder = ({
  isRecording,
  recordingTime,
  onStartRecording,
  onStopRecording,
  hasRecording
}: AudioRecorderProps) => {
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border-2 border-blue-200">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Grabar Audio de tu Discurso</h3>

      <div className="flex flex-col items-center gap-4">
        <button
          type="button"
          onClick={isRecording ? onStopRecording : onStartRecording}
          className={`flex items-center gap-3 px-6 py-3 rounded-lg font-semibold transition-all ${
            isRecording
              ? 'bg-red-500 hover:bg-red-600 text-white'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {isRecording ? (
            <>
              <Square size={20} fill="currentColor" />
              Detener grabación
            </>
          ) : (
            <>
              <Mic size={20} />
              Empezar a grabar discurso
            </>
          )}
        </button>

        <div className="text-center">
          <p className="text-sm text-gray-600 mb-1">
            Estado: {isRecording ? (
              <span className="text-red-600 font-semibold animate-pulse">Grabando...</span>
            ) : hasRecording ? (
              <span className="text-green-600 font-semibold">Grabación completada</span>
            ) : (
              <span className="text-gray-500">No grabando</span>
            )}
          </p>
          {(isRecording || hasRecording) && (
            <p className="text-2xl font-bold text-blue-600">
              {formatTime(recordingTime)}
            </p>
          )}
        </div>

        {hasRecording && !isRecording && (
          <p className="text-sm text-green-700 bg-green-50 px-4 py-2 rounded-lg border border-green-200">
            ✓ Audio grabado correctamente. Haz clic en "Analizar mi voz" para continuar.
          </p>
        )}
      </div>
    </div>
  );
};
