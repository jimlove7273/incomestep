import React from 'react';
import { formatCurrency } from '../lib/formatters';
import { Tooltip } from './Tooltip';

type SummaryCardProps = {
  title: string;
  value: string | number;
  description: string;
  tooltip?: string;
  isCurrency?: boolean;
  hasIncreasingIncome?: boolean; // Indicates if value represents a starting amount that increases over time
};

export const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  value,
  description,
  tooltip,
  isCurrency = true,
  hasIncreasingIncome = false,
}) => {
  return (
    <div className="bg-white rounded-lg shadow p-6 border border-gray-200 hover:border-blue-300 transition-colors duration-200 shadow-md">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-medium text-gray-900">{title}</h3>
          <p className="mt-1 text-2xl font-semibold text-blue-600">
            {typeof value === 'number'
              ? isCurrency
                ? `${formatCurrency(value)}${hasIncreasingIncome ? '+' : ''}`
                : `${value}${hasIncreasingIncome ? '+' : ''}`
              : value}
          </p>
        </div>
        {tooltip && (
          <Tooltip content={tooltip}>
            <span className="text-gray-500 text-sm cursor-help">ⓘ</span>
          </Tooltip>
        )}
      </div>
      <p className="mt-2 text-sm text-gray-500">{description}</p>
    </div>
  );
};
