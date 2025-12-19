import React from 'react';
import { fiaExplainers } from '../lib/explainers';

type ExplanationPanelProps = {
  currentExplanation: string;
  onExplanationChange: (explanation: string) => void;
};

export const ExplanationPanel: React.FC<ExplanationPanelProps> = ({
  currentExplanation,
  onExplanationChange,
}) => {
  return (
    <div className="bg-white rounded-lg shadow p-6 border border-gray-200">
      <h3 className="text-lg font-medium text-gray-900 mb-4">
        FIA Concepts Explained
      </h3>

      <div className="mb-4">
        <button
          onClick={() => onExplanationChange(fiaExplainers.whatIsFia())}
          className="text-left text-blue-600 hover:text-blue-800 block mb-2"
        >
          What is a Fixed Indexed Annuity?
        </button>

        <button
          onClick={() => onExplanationChange(fiaExplainers.incomeModels())}
          className="text-left text-blue-600 hover:text-blue-800 block mb-2"
        >
          Income Models Explained
        </button>

        <button
          onClick={() =>
            onExplanationChange(fiaExplainers.accountValueVsIncomeBase())
          }
          className="text-left text-blue-600 hover:text-blue-800 block mb-2"
        >
          Account Value vs Income Base
        </button>

        <button
          onClick={() =>
            onExplanationChange(fiaExplainers.indexReturnsVsIncome())
          }
          className="text-left text-blue-600 hover:text-blue-800 block mb-2"
        >
          Why Index Returns Affect Account Value But Not Income
        </button>

        <button
          onClick={() =>
            onExplanationChange(fiaExplainers.flatIncomeExplanation())
          }
          className="text-left text-blue-600 hover:text-blue-800 block mb-2"
        >
          Why Income May Stay Flat Even In Strong Markets
        </button>

        <button
          onClick={() => onExplanationChange(fiaExplainers.guaranteedIncome())}
          className="text-left text-blue-600 hover:text-blue-800 block"
        >
          Why Income Continues Even If Account Value Reaches Zero
        </button>
      </div>

      <div className="mt-4 p-4 bg-blue-50 rounded-md">
        <p className="text-gray-700">{currentExplanation}</p>
      </div>
    </div>
  );
};
