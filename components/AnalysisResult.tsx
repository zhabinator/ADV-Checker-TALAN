
import React from 'react';
import type { AnalysisResponse } from '../types';
import { Verdict } from '../types';
import { CheckCircleIcon, WarningIcon, ErrorIcon } from './Icons';

interface AnalysisResultProps {
  result: AnalysisResponse;
}

const verdictConfig = {
  [Verdict.Compliant]: {
    title: 'Нарушений не обнаружено',
    color: 'green',
    Icon: CheckCircleIcon,
  },
  [Verdict.PotentialIssues]: {
    title: 'Обнаружены потенциальные риски',
    color: 'yellow',
    Icon: WarningIcon,
  },
  [Verdict.Violation]: {
    title: 'Обнаружены явные нарушения',
    color: 'red',
    Icon: ErrorIcon,
  },
};

const AnalysisResult: React.FC<AnalysisResultProps> = ({ result }) => {
  const config = verdictConfig[result.verdict] || verdictConfig[Verdict.PotentialIssues];
  const colors = {
    green: { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-400', icon: 'text-green-500' },
    yellow: { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-400', icon: 'text-yellow-500' },
    red: { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-400', icon: 'text-red-500' },
  };
  const currentColors = colors[config.color];


  return (
    <div className="w-full text-left">
      <div className={`flex items-start p-4 rounded-lg ${currentColors.bg} border ${currentColors.border}`}>
        <config.Icon className={`w-6 h-6 mr-3 flex-shrink-0 ${currentColors.icon}`} />
        <div>
          <h4 className={`font-bold text-lg ${currentColors.text}`}>{config.title}</h4>
          <p className={`mt-1 text-sm ${currentColors.text}`}>{result.summary}</p>
        </div>
      </div>

      {result.findings && result.findings.length > 0 && (
        <div className="mt-6">
          <h5 className="font-bold text-slate-800 mb-3">Детальный разбор:</h5>
          <ul className="space-y-4">
            {result.findings.map((finding, index) => (
              <li key={index} className="p-4 bg-white border border-slate-200 rounded-lg">
                <p className="font-semibold text-blue-700">{finding.law}, {finding.article}</p>
                <p className="mt-1 text-slate-700"><strong>Проблема:</strong> {finding.issue}</p>
                <p className="mt-2 text-sm text-slate-600 bg-slate-50 p-2 rounded"><strong>Рекомендация:</strong> {finding.recommendation}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default AnalysisResult;