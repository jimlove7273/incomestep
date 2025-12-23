'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../../context/authContext';
import { useRouter } from 'next/navigation';
import { DiaInputs } from '../../../types/annuity';
import { YearlyProjection } from '../../../types/fia';
import { calculateDia } from '../../../lib/calculations/dia';
import { InputField } from '../../../components/InputField';
import { SelectField } from '../../../components/SelectField';
import { Toggle } from '../../../components/Toggle';
import { ExportControls } from '../../../components/ExportControls';
import Header from '../../../components/Header';

export default function DiaCalculator() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  // Initialize default inputs
  const [inputs, setInputs] = useState<DiaInputs>({
    initialInvestment: 100000,
    currentAge: 55,
    incomeStartAge: 65,
    payoutOption: 'life-only',
    colaRider: false,
    colaRate: 2,
  });

  // Calculate projections when inputs change
  const { projections, summary } = useMemo(() => {
    return calculateDia(inputs);
  }, [inputs]);

  // Handle input changes
  const handleInputChange = (
    name: keyof DiaInputs,
    value: string | number | boolean,
  ) => {
    // Convert string values to appropriate types for numeric fields
    let convertedValue: string | number | boolean = value;

    if (typeof value === 'string' && name !== 'payoutOption') {
      const numValue = parseFloat(value);
      convertedValue = isNaN(numValue) ? 0 : numValue;
    }

    setInputs((prev) => ({
      ...prev,
      [name]: convertedValue,
    }));
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Deferred Income Annuity Calculator" />

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Input Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Calculator Inputs
              </h2>

              <InputField
                label="Initial Investment"
                id="initialInvestment"
                type="number"
                value={inputs.initialInvestment}
                onChange={(value) =>
                  handleInputChange('initialInvestment', value)
                }
                min="1000"
                step="1000"
                tooltip="The amount you initially invest in the DIA"
              />

              <div className="grid grid-cols-2 gap-4">
                <InputField
                  label="Current Age"
                  id="currentAge"
                  type="number"
                  value={inputs.currentAge}
                  onChange={(value) => handleInputChange('currentAge', value)}
                  min="18"
                  max="80"
                  step="1"
                  tooltip="Your current age"
                />

                <InputField
                  label="Income Start Age"
                  id="incomeStartAge"
                  type="number"
                  value={inputs.incomeStartAge}
                  onChange={(value) =>
                    handleInputChange('incomeStartAge', value)
                  }
                  min="50"
                  max="85"
                  step="1"
                  tooltip="The age when you want income payments to begin"
                />
              </div>

              <SelectField
                label="Payout Option"
                id="payoutOption"
                value={inputs.payoutOption}
                onChange={(value) => handleInputChange('payoutOption', value)}
                options={[
                  { value: 'life-only', label: 'Life Only' },
                  { value: 'period-certain', label: 'Life + Period Certain' },
                  { value: 'cash-refund', label: 'Life + Cash Refund' },
                ]}
                tooltip="Choose how your income payments are structured"
              />

              <Toggle
                label="Add COLA Rider"
                checked={inputs.colaRider}
                onChange={(checked) => handleInputChange('colaRider', checked)}
                tooltip="Add a Cost of Living Adjustment rider to your income"
              />

              {inputs.colaRider && (
                <InputField
                  label="COLA Rate (%)"
                  id="colaRate"
                  type="number"
                  value={inputs.colaRate}
                  onChange={(value) => handleInputChange('colaRate', value)}
                  min="0"
                  max="3"
                  step="0.1"
                  tooltip="Annual percentage increase to your income for cost of living adjustments"
                />
              )}

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  How DIAs Work
                </h3>
                <p className="text-sm text-gray-600">
                  A Deferred Income Annuity (DIA) is designed to provide
                  guaranteed income starting at a future date. You make a single
                  premium payment now and receive regular income payments
                  beginning at a predetermined future date.
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  DIAs are excellent for creating a {`"`}floor{`"`} of
                  guaranteed income in retirement, helping to ensure you won
                  {`'`}t outlive your savings.
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  Example: With a $100,000 investment at age 55, starting income
                  at age 65, you might receive approximately $
                  {Math.round(100000 * 0.006 * 12).toLocaleString()}
                  per year for life.
                </p>
              </div>
            </div>
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-2">
            <div className="bg-white shadow rounded-lg p-6 mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Results Summary
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors duration-200 shadow-md">
                  <h3 className="text-lg font-medium text-gray-900">
                    Starting Monthly Income
                  </h3>
                  <p className="text-2xl font-bold text-blue-600">
                    $
                    {summary.startingMonthlyIncome?.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    Beginning at age {inputs.incomeStartAge}
                  </p>
                </div>

                <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors duration-200 shadow-md">
                  <h3 className="text-lg font-medium text-gray-900">
                    Starting Annual Income
                  </h3>
                  <p className="text-2xl font-bold text-green-600">
                    $
                    {summary.startingAnnualIncome?.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    Beginning at age {inputs.incomeStartAge}
                  </p>
                </div>

                <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors duration-200 shadow-md">
                  <h3 className="text-lg font-medium text-gray-900">
                    Deferral Period
                  </h3>
                  <p className="text-2xl font-bold text-purple-600">
                    {summary.deferralYears} years
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    From now until income starts
                  </p>
                </div>
              </div>

              <ExportControls
                projections={projections.map(
                  (p) =>
                    ({
                      year: p.year,
                      accountValue: p.accountValue,
                      monthlyIncome: p.monthlyIncome,
                      annualIncome: p.annualIncome,
                    } as unknown as YearlyProjection),
                )}
                title="DIA Projection"
                calculatorType="dia"
                inputs={inputs}
              />
            </div>

            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  Income Projection
                </h2>
                <div className="text-sm text-gray-500">
                  Showing {projections.length} years
                </div>
              </div>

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
                        Account Value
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
                        Annual Income
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {projections.map((projection, index) => {
                      // Calculate the year when income starts (after deferral period)
                      const deferralYears =
                        inputs.incomeStartAge - inputs.currentAge;
                      const incomeStartYear = deferralYears + 1;
                      const isIncomeRow = projection.year >= incomeStartYear;

                      return (
                        <tr
                          key={projection.year}
                          className={isIncomeRow ? 'bg-blue-50' : ''}
                        >
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {projection.year}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            $
                            {projection.accountValue.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {projection.monthlyIncome
                              ? `$${projection.monthlyIncome.toLocaleString(
                                  undefined,
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  },
                                )}`
                              : '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {projection.annualIncome
                              ? `$${projection.annualIncome.toLocaleString(
                                  undefined,
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  },
                                )}`
                              : '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
