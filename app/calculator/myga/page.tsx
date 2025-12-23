'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../../context/authContext';
import { useRouter } from 'next/navigation';
import { MygaInputs } from '../../../types/annuity';
import { YearlyProjection } from '../../../types/fia';
import { calculateMyga } from '../../../lib/calculations/myga';
import { InputField } from '../../../components/InputField';
import { SelectField } from '../../../components/SelectField';
import { ExportControls } from '../../../components/ExportControls';

export default function MygaCalculator() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  // Initialize default inputs
  const [inputs, setInputs] = useState<MygaInputs>({
    initialInvestment: 100000,
    guaranteedRate: 4,
    guaranteePeriod: 5,
  });

  // Calculate projections when inputs change
  const { projections, summary } = useMemo(() => {
    return calculateMyga(inputs);
  }, [inputs]);

  // Handle input changes
  const handleInputChange = (
    name: keyof MygaInputs,
    value: string | number,
  ) => {
    // Convert string values to appropriate types for numeric fields
    let convertedValue: string | number = value;

    if (typeof value === 'string') {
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
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">
              MYGA Calculator
            </h1>
            <button
              onClick={() => router.push('/dashboard')}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>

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
                tooltip="The amount you initially invest in the MYGA"
              />

              <InputField
                label="Guaranteed Rate (%)"
                id="guaranteedRate"
                type="number"
                value={inputs.guaranteedRate}
                onChange={(value) => handleInputChange('guaranteedRate', value)}
                min="0"
                max="10"
                step="0.1"
                tooltip="The fixed annual interest rate guaranteed for the entire term"
              />

              <SelectField
                label="Guarantee Period"
                id="guaranteePeriod"
                value={inputs.guaranteePeriod.toString()}
                onChange={(value) =>
                  handleInputChange('guaranteePeriod', parseInt(value))
                }
                options={[
                  { value: '3', label: '3 Years' },
                  { value: '5', label: '5 Years' },
                  { value: '7', label: '7 Years' },
                  { value: '10', label: '10 Years' },
                ]}
                tooltip="The number of years the guaranteed rate will be locked in"
              />

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  How MYGAs Work
                </h3>
                <p className="text-sm text-gray-600">
                  A Multi-Year Guarantee Annuity (MYGA) is like a bank
                  certificate of deposit (CD) but issued by an insurance
                  company. It offers a guaranteed interest rate for a specified
                  period, with no risk of loss of principal.
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  Unlike a regular fixed annuity, the rate in a MYGA is locked
                  for the entire term and will not change, regardless of market
                  conditions.
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  Example: With a $100,000 investment at 4% guaranteed rate for
                  5 years, your account would grow to approximately $
                  {Math.round(100000 * Math.pow(1 + 0.04, 5)).toLocaleString()}.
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
                    Final Value
                  </h3>
                  <p className="text-2xl font-bold text-blue-600">
                    $
                    {summary.finalAccountValue?.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    At the end of the guarantee period
                  </p>
                </div>

                <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors duration-200 shadow-md">
                  <h3 className="text-lg font-medium text-gray-900">
                    Effective Yield
                  </h3>
                  <p className="text-2xl font-bold text-green-600">
                    {summary.effectiveAnnualYield?.toFixed(2)}%
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    Annual compounded return
                  </p>
                </div>

                <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors duration-200 shadow-md">
                  <h3 className="text-lg font-medium text-gray-900">
                    Guarantee Period
                  </h3>
                  <p className="text-2xl font-bold text-purple-600">
                    {inputs.guaranteePeriod} years
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    Locked rate period
                  </p>
                </div>
              </div>

              <ExportControls
                projections={projections.map(
                  (p) =>
                    ({
                      year: p.year,
                      accountValue: p.accountValue,
                      interestEarned: p.interestEarned,
                    } as unknown as YearlyProjection),
                )}
                title="MYGA Projection"
                calculatorType="myga"
                inputs={inputs}
              />
            </div>

            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  Growth Projection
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
                        Interest Earned
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {projections.map((projection) => (
                      <tr key={projection.year}>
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
                          $
                          {projection.interestEarned?.toLocaleString(
                            undefined,
                            {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            },
                          )}
                        </td>
                      </tr>
                    ))}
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
