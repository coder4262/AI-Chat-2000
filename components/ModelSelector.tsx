
import React from 'react';
import type { AIModel } from '../types';
import { TrashIcon } from './icons/TrashIcon';

interface ModelSelectorProps {
  models: AIModel[];
  selectedModel: AIModel;
  onSelectModel: (model: AIModel) => void;
  onClearHistory: () => void;
}

export const ModelSelector: React.FC<ModelSelectorProps> = ({ models, selectedModel, onSelectModel, onClearHistory }) => {
  return (
    <div className="flex flex-col h-full">
      <h2 className="text-lg font-semibold text-gray-200 mb-4">Select a Model</h2>
      <div className="flex-grow space-y-2">
        {models.map((model) => (
          <button
            key={model.id}
            onClick={() => onSelectModel(model)}
            className={`w-full text-left p-3 rounded-lg transition-colors duration-200 ${
              selectedModel.id === model.id
                ? 'bg-blue-600/30 text-white'
                : 'bg-gray-800/50 hover:bg-gray-700/50'
            }`}
          >
            <p className="font-medium">{model.name}</p>
            <p className="text-xs text-gray-400 mt-1">{model.description}</p>
          </button>
        ))}
      </div>
      <div className="mt-4">
        <button
          onClick={onClearHistory}
          title="Clear chat history for this model"
          className="w-full flex items-center justify-center space-x-2 p-2 rounded-lg text-sm text-gray-400 bg-gray-800/50 hover:bg-red-600/30 hover:text-red-300 transition-colors duration-200"
        >
          <TrashIcon className="w-4 h-4" />
          <span>Clear History</span>
        </button>
      </div>
    </div>
  );
};
