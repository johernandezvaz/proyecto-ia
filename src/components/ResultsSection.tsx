import { AnalysisResult } from '../types/analysis';
import { TrendingUp, MessageSquare, Volume2, Brain } from 'lucide-react';

interface ResultsSectionProps {
  result: AnalysisResult;
  recommendations: string[];
}

export const ResultsSection = ({ result, recommendations }: ResultsSectionProps) => {
  const getConfidenceColor = (label: string): string => {
    if (label === 'Confiado') return 'text-green-700 bg-green-50 border-green-200';
    if (label === 'Algo nervioso') return 'text-yellow-700 bg-yellow-50 border-yellow-200';
    return 'text-red-700 bg-red-50 border-red-200';
  };

  const getSpeedColor = (label: string): string => {
    if (label === 'Adecuado') return 'text-green-700 bg-green-50 border-green-200';
    return 'text-amber-700 bg-amber-50 border-amber-200';
  };

  const getFillersColor = (label: string): string => {
    if (label === 'Pocas') return 'text-green-700 bg-green-50 border-green-200';
    if (label === 'Moderadas') return 'text-yellow-700 bg-yellow-50 border-yellow-200';
    return 'text-red-700 bg-red-50 border-red-200';
  };

  const getVolumeColor = (label: string): string => {
    if (label === 'Adecuado') return 'text-green-700 bg-green-50 border-green-200';
    return 'text-blue-700 bg-blue-50 border-blue-200';
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className={`bg-white rounded-xl shadow-xl p-8 mb-6 border-2 ${getConfidenceColor(result.confidenceLabel)}`}>
        <div className="flex items-center gap-3 mb-4">
          <Brain size={32} />
          <h2 className="text-3xl font-bold">Nivel estimado de confianza en tu voz</h2>
        </div>
        <div className="text-center mt-6">
          <div className="text-6xl font-bold mb-2">
            {(result.confidence * 100).toFixed(1)}%
          </div>
          <div className="text-2xl font-semibold">
            {result.confidenceLabel}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className={`bg-white rounded-xl shadow-lg p-6 border-2 ${getSpeedColor(result.speedLabel)}`}>
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={24} />
            <h3 className="text-lg font-semibold">Velocidad</h3>
          </div>
          <div className="text-3xl font-bold mb-1">{result.speedLabel}</div>
          {result.wpm !== null && (
            <div className="text-sm opacity-80">{Math.round(result.wpm)} palabras/min</div>
          )}
        </div>

        <div className={`bg-white rounded-xl shadow-lg p-6 border-2 ${getFillersColor(result.fillersLabel)}`}>
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare size={24} />
            <h3 className="text-lg font-semibold">Muletillas</h3>
          </div>
          <div className="text-3xl font-bold mb-1">{result.fillersLabel}</div>
        </div>

        <div className={`bg-white rounded-xl shadow-lg p-6 border-2 ${getVolumeColor(result.volumeLabel)}`}>
          <div className="flex items-center gap-2 mb-4">
            <Volume2 size={24} />
            <h3 className="text-lg font-semibold">Volumen</h3>
          </div>
          <div className="text-3xl font-bold mb-1">{result.volumeLabel}</div>
        </div>
      </div>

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
