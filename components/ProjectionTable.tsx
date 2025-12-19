import React, { useState } from 'react';
import { YearlyProjection } from '../types/fia';
import { formatCurrency, formatPercentage } from '../lib/formatters';
import { explainYearCalculation } from '../lib/explainers';
import { FiaInputs } from '../types/fia';

type ProjectionTableProps = {
  projections: YearlyProjection[];
  inputs: FiaInputs;
};

export const ProjectionTable: React.FC<ProjectionTableProps> = ({
  projections,
  inputs,
}) => {
  const [expandedRows, setExpandedRows] = useState<Record<number, boolean>>({});

  const toggleRow = (year: number) => {
    setExpandedRows((prev) => ({
      ...prev,
      [year]: !prev[year],
    }));
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Year
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Index Return
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Credited Return
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Account Value<span className="text-xs">*</span>
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Income Base
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Monthly Income
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Income Increase Method
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Income Reset Applied?
            </th>
            <th
              scope="col"
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Details
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {projections.map((projection) => (
            <React.Fragment key={projection.year}>
              <tr className={projection.incomeStarted ? 'bg-blue-50' : ''}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {projection.year}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatPercentage(projection.indexReturn)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatPercentage(projection.creditedReturn)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatCurrency(projection.accountValue)}
                  {projection.incomeStarted &&
                    projection.indexReturn === 0 &&
                    projection.creditedReturn === 0 && (
                      <span
                        className="ml-1 text-xs text-gray-400"
                        title="Values may be frozen after income begins"
                      >
                        *
                      </span>
                    )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatCurrency(projection.incomeBase)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {projection.incomeStarted
                    ? formatCurrency(projection.monthlyIncome)
                    : '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {projection.incomeStarted
                    ? projection.incomeIncreaseMethod
                    : '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {projection.incomeStarted
                    ? projection.incomeResetApplied
                      ? 'Yes'
                      : 'No'
                    : '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <button
                    onClick={() => toggleRow(projection.year)}
                    className="text-blue-600 hover:text-blue-900"
                  >
                    {expandedRows[projection.year] ? 'Hide' : 'Show'}
                  </button>
                </td>
              </tr>
              {expandedRows[projection.year] && (
                <tr>
                  <td colSpan={9} className="px-6 py-4 bg-gray-50">
                    <div className="text-sm text-gray-700 whitespace-pre-line">
                      {explainYearCalculation(projection, inputs)}
                    </div>
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
      <div className="px-6 py-3 text-xs text-gray-500 border-t border-gray-200">
        <p>
          * Values may be frozen after income begins as index returns are no
          longer applied to account value.
        </p>
      </div>
    </div>
  );
};
