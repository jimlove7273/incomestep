'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/authContext';
import { useRouter } from 'next/navigation';
import {
  FiaInputs,
  IncomeModel,
  YearlyProjection,
  FiaSummary,
} from '../../types/fia';
import {
  calculateFiaProjections,
  getPresetIndexReturns,
} from '../../lib/fiaCalculator';
import { fiaExplainers } from '../../lib/explainers';
import { InputField } from '../../components/InputField';
import { SelectField } from '../../components/SelectField';
import { SummaryCard } from '../../components/SummaryCard';
import { ProjectionTable } from '../../components/ProjectionTable';
import { ExplanationPanel } from '../../components/ExplanationPanel';
import { ExportControls } from '../../components/ExportControls';
import { Toggle } from '../../components/Toggle';

export default function IncomeStepCalculator() {
  const { isAuthenticated, logout } = useAuth();
  const router = useRouter();

  // Redirect to login if not authenticated
  React.useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  // Initialize default inputs
  const [inputs, setInputs] = useState<FiaInputs>({
    initialDeposit: 100000,
    bonusPercentage: 10,
    participationRate: 90,
    annualCap: 10,
    indexReturns: Array(20).fill(0.05), // Default 5% for 20 years
    yearsBeforeIncomeStarts: 10,
    incomeModel: 'step-up',
    stepUpRate: 2,
    payoutRate: 5,
    projectionLength: 30,
    increasingIncomeRider: false,
    increasingIncomeRate: 2,
    marketLinkedIncomeReset: false,
    // New properties for advanced options
    postIncomeRollUp: false,
    postIncomeRollUpRate: 1,
    postIncomeRollUpType: 'fixed',
    aggressiveMarketLinkedReset: false,
    aggressiveResetFactor: 100,
  });

  const [projections, setProjections] = useState<YearlyProjection[]>([]);
  const [summary, setSummary] = useState<FiaSummary>({
    incomeStartYear: 0,
    monthlyIncome: 0,
    annualIncome: 0,
    incomeType: '',
    hasIncreasingIncome: false,
  });
  const [currentExplanation, setCurrentExplanation] = useState<string>(
    fiaExplainers.whatIsFia(),
  );
  const [scenarioPreset, setScenarioPreset] = useState<string>('moderate');
  const [showIndexReturns, setShowIndexReturns] = useState<boolean>(false);

  // Calculate projections when inputs change
  const calculationResult = useMemo(
    () => calculateFiaProjections(inputs),
    [inputs],
  );

  useEffect(() => {
    setProjections(calculationResult.projections);
    setSummary(calculationResult.summary);
  }, [calculationResult]);

  // Handle input changes
  const handleInputChange = (
    name: keyof FiaInputs,
    value: string | number | boolean | number[],
  ) => {
    // Convert string values to appropriate types for numeric fields
    let convertedValue: string | number | boolean | number[] = value;

    // List of numeric fields that should be converted from strings
    const numericFields: (keyof FiaInputs)[] = [
      'initialDeposit',
      'bonusPercentage',
      'participationRate',
      'annualCap',
      'yearsBeforeIncomeStarts',
      'stepUpRate',
      'payoutRate',
      'projectionLength',
      'increasingIncomeRate',
      'postIncomeRollUpRate',
      'aggressiveResetFactor',
    ];

    if (typeof value === 'string' && numericFields.includes(name)) {
      const numValue = parseFloat(value);
      convertedValue = isNaN(numValue) ? 0 : numValue;
    }

    setInputs((prev) => ({
      ...prev,
      [name]: convertedValue,
    }));
  };

  // Handle index return changes
  const handleIndexReturnChange = (index: number, value: string) => {
    const newReturns = [...inputs.indexReturns];
    newReturns[index] = parseFloat(value) || 0;
    handleInputChange('indexReturns', newReturns);
  };

  // Apply preset scenario
  const applyPresetScenario = (
    scenario: 'conservative' | 'moderate' | 'optimistic',
  ) => {
    const returns = getPresetIndexReturns(scenario, inputs.projectionLength);
    setInputs((prev) => ({
      ...prev,
      indexReturns: returns,
    }));
    setScenarioPreset(scenario);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">
              IncomeStep FIA Calculator
            </h1>
            <button
              onClick={logout}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              Logout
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

              <div className="grid grid-cols-2 gap-4">
                <InputField
                  label="Initial Deposit"
                  id="initialDeposit"
                  type="number"
                  value={inputs.initialDeposit}
                  onChange={(value) =>
                    handleInputChange('initialDeposit', value)
                  }
                  min="1000"
                  step="1000"
                  tooltip="The amount you initially invest in the annuity"
                />

                <InputField
                  label="Bonus Percentage"
                  id="bonusPercentage"
                  type="number"
                  value={inputs.bonusPercentage}
                  onChange={(value) =>
                    handleInputChange('bonusPercentage', value)
                  }
                  min="0"
                  max="20"
                  step="0.1"
                  tooltip="Additional percentage added to your initial deposit as a bonus"
                />
              </div>

              <div className="grid grid-cols-5 gap-4">
                <div className="col-span-3">
                  <InputField
                    label="Participation Rate (%)"
                    id="participationRate"
                    type="number"
                    value={inputs.participationRate}
                    onChange={(value) =>
                      handleInputChange('participationRate', value)
                    }
                    min="0"
                    max="100"
                    step="1"
                    tooltip="Percentage of index gain that is credited to your account"
                  />
                </div>

                <div className="col-span-2">
                  <InputField
                    label="Annual Cap (%)"
                    id="annualCap"
                    type="number"
                    value={inputs.annualCap}
                    onChange={(value) => handleInputChange('annualCap', value)}
                    min="0"
                    max="20"
                    step="0.1"
                    tooltip="Maximum credited return percentage per year"
                  />
                </div>
              </div>

              <div className="mb-4 bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Index Annual Returns
                  </label>
                  <button
                    onClick={() => setShowIndexReturns(!showIndexReturns)}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    {showIndexReturns ? 'Hide' : 'Show'} Individual Years
                  </button>
                </div>

                <div className="flex space-x-2 mb-2">
                  <button
                    onClick={() => applyPresetScenario('conservative')}
                    className={`px-3 py-1 text-sm rounded-md ${
                      scenarioPreset === 'conservative'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Conservative
                  </button>
                  <button
                    onClick={() => applyPresetScenario('moderate')}
                    className={`px-3 py-1 text-sm rounded-md ${
                      scenarioPreset === 'moderate'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Moderate
                  </button>
                  <button
                    onClick={() => applyPresetScenario('optimistic')}
                    className={`px-3 py-1 text-sm rounded-md ${
                      scenarioPreset === 'optimistic'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    Optimistic
                  </button>
                </div>

                {showIndexReturns && (
                  <div className="mt-2 max-h-40 overflow-y-auto border border-gray-200 rounded p-2">
                    {inputs.indexReturns.map((_, index) => (
                      <div key={index} className="flex items-center mb-1">
                        <span className="text-sm text-gray-500 w-16">
                          Year {index + 1}:
                        </span>
                        <input
                          type="number"
                          value={inputs.indexReturns[index] * 100}
                          onChange={(e) =>
                            handleIndexReturnChange(
                              index,
                              String(parseFloat(e.target.value) / 100 || 0),
                            )
                          }
                          className="ml-2 w-20 px-2 py-1 border border-gray-300 rounded text-sm bg-white"
                          step="0.1"
                          min="-100"
                          max="100"
                        />
                        <span className="ml-1 text-sm text-gray-500">%</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <InputField
                label="Years Before Income Starts"
                id="yearsBeforeIncomeStarts"
                type="number"
                value={inputs.yearsBeforeIncomeStarts}
                onChange={(value) =>
                  handleInputChange('yearsBeforeIncomeStarts', value)
                }
                min="1"
                max="30"
                step="1"
                tooltip="Number of years the annuity accumulates before income payments begin"
              />

              <SelectField
                label="Income Model"
                id="incomeModel"
                value={inputs.incomeModel}
                onChange={(value) =>
                  handleInputChange('incomeModel', value as IncomeModel)
                }
                options={[
                  { value: 'flat', label: 'Flat Income (Guaranteed)' },
                  {
                    value: 'step-up',
                    label: 'Step-Up Income (Pre-Income Only)',
                  },
                  {
                    value: 'step-up-with-reset',
                    label: 'Step-Up + Market-Linked Income Reset (Advanced)',
                  },
                ]}
                tooltip="Choose your income model: Flat guarantees the same income throughout retirement, Step-Up increases the income base before withdrawals begin, and Step-Up with Market-Linked Reset may increase income after withdrawals begin based on market performance."
              />
              <div className="text-xs text-gray-500 mt-1">
                {inputs.incomeModel === 'flat' &&
                  'Income remains constant throughout retirement.'}
                {inputs.incomeModel === 'step-up' &&
                  'Income base grows annually before income starts. Actual payments remain level after income begins.'}
                {inputs.incomeModel === 'step-up-with-reset' &&
                  'Income base grows annually before income starts. After income begins, may increase based on market performance (not guaranteed).'}
              </div>

              {inputs.incomeModel === 'step-up' && (
                <InputField
                  label="Step-Up Rate (%)"
                  id="stepUpRate"
                  type="number"
                  value={inputs.stepUpRate}
                  onChange={(value) => handleInputChange('stepUpRate', value)}
                  min="0"
                  max="100"
                  step="0.1"
                  tooltip="Annual percentage increase to income base during accumulation phase"
                />
              )}

              <div className="grid grid-cols-2 gap-4 mb-4">
                <InputField
                  label="Payout Rate (%)"
                  id="payoutRate"
                  type="number"
                  value={inputs.payoutRate}
                  onChange={(value) => handleInputChange('payoutRate', value)}
                  min="0"
                  max="20"
                  step="0.1"
                  tooltip="Percentage of income base used to calculate annual payments"
                />

                <InputField
                  label="Projection Years"
                  id="projectionLength"
                  type="number"
                  value={inputs.projectionLength}
                  onChange={(value) =>
                    handleInputChange('projectionLength', value)
                  }
                  min="10"
                  max="50"
                  step="1"
                  tooltip="Total number of years to project"
                />
              </div>

              <div className="pt-4 border-t border-gray-200 bg-gray-50 p-4 rounded-lg mt-4">
                <h3 className="text-lg font-medium text-gray-900 mb-3">
                  Advanced Income Increase Options
                </h3>

                {/* Increasing Income Rider (COLA-style) */}
                <div className="mb-4">
                  <Toggle
                    label="Enable Increasing Income Rider"
                    checked={inputs.increasingIncomeRider}
                    onChange={(checked) =>
                      setInputs((prev) => ({
                        ...prev,
                        increasingIncomeRider: checked,
                        // Disable other options if this one is enabled
                        marketLinkedIncomeReset: checked
                          ? false
                          : prev.marketLinkedIncomeReset,
                        postIncomeRollUp: checked
                          ? false
                          : prev.postIncomeRollUp,
                        aggressiveMarketLinkedReset: checked
                          ? false
                          : prev.aggressiveMarketLinkedReset,
                      }))
                    }
                    tooltip="If enabled, your income will increase annually after income begins"
                  />
                  <p className="mt-2 text-sm text-gray-600">
                    Income increases annually by a fixed percentage after income
                    begins.
                  </p>

                  {inputs.increasingIncomeRider && (
                    <InputField
                      label="Annual Increase Rate (%)"
                      id="increasingIncomeRate"
                      type="number"
                      value={inputs.increasingIncomeRate}
                      onChange={(value) =>
                        handleInputChange('increasingIncomeRate', value)
                      }
                      min="0"
                      max="10"
                      step="0.1"
                      tooltip="Annual percentage increase to your income after payments begin"
                    />
                  )}
                </div>

                {/* Market-Linked Income Reset (Conservative) */}
                <div className="mb-4">
                  <Toggle
                    label="Market-Linked Income Reset (Conservative)"
                    checked={inputs.marketLinkedIncomeReset}
                    onChange={(checked) =>
                      setInputs((prev) => ({
                        ...prev,
                        marketLinkedIncomeReset: checked,
                        // Disable other options if this one is enabled
                        postIncomeRollUp: checked
                          ? false
                          : prev.postIncomeRollUp,
                        aggressiveMarketLinkedReset: checked
                          ? false
                          : prev.aggressiveMarketLinkedReset,
                        increasingIncomeRider: checked
                          ? false
                          : prev.increasingIncomeRider,
                      }))
                    }
                    tooltip="Conservative version. Income may increase annually after income begins based on market performance (not guaranteed)"
                  />
                  <p className="mt-2 text-sm text-gray-600">
                    Market-Linked Income Reset compares your current income to
                    what it could be based on market performance. Income
                    increases only if the market supports a higher payout.
                  </p>

                  {inputs.marketLinkedIncomeReset && (
                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-4 mt-3">
                      <div className="flex">
                        <div className="shrink-0">
                          <svg
                            className="h-5 w-5 text-yellow-400"
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path
                              fillRule="evenodd"
                              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <p className="text-sm text-yellow-700">
                            ⚠️ Income resets depend on market performance and
                            are not guaranteed. Poor market years may result in
                            no income increase.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Post-Income Roll-Up (Option B) */}
                <div className="mb-4">
                  <Toggle
                    label="Post-Income Roll-Up (Advanced)"
                    checked={inputs.postIncomeRollUp}
                    onChange={(checked) =>
                      setInputs((prev) => ({
                        ...prev,
                        postIncomeRollUp: checked,
                        // Disable other options if this one is enabled
                        marketLinkedIncomeReset: checked
                          ? false
                          : prev.marketLinkedIncomeReset,
                        aggressiveMarketLinkedReset: checked
                          ? false
                          : prev.aggressiveMarketLinkedReset,
                        increasingIncomeRider: checked
                          ? false
                          : prev.increasingIncomeRider,
                      }))
                    }
                    tooltip="Rare feature. Income base continues growing after income starts."
                  />
                  <p className="mt-2 text-sm text-gray-600">
                    Income base continues to grow AFTER income starts.
                  </p>

                  {inputs.postIncomeRollUp && (
                    <div className="mt-3 space-y-3">
                      <div className="flex items-center space-x-4">
                        <label className="text-sm font-medium text-gray-700">
                          Roll-Up Type:
                        </label>
                        <div className="flex space-x-4">
                          <label className="inline-flex items-center">
                            <input
                              type="radio"
                              name="rollUpType"
                              checked={inputs.postIncomeRollUpType === 'fixed'}
                              onChange={() =>
                                setInputs((prev) => ({
                                  ...prev,
                                  postIncomeRollUpType: 'fixed',
                                }))
                              }
                              className="text-blue-600"
                            />
                            <span className="ml-2 text-sm text-gray-700">
                              Fixed %
                            </span>
                          </label>
                          <label className="inline-flex items-center">
                            <input
                              type="radio"
                              name="rollUpType"
                              checked={
                                inputs.postIncomeRollUpType === 'index-linked'
                              }
                              onChange={() =>
                                setInputs((prev) => ({
                                  ...prev,
                                  postIncomeRollUpType: 'index-linked',
                                }))
                              }
                              className="text-blue-600"
                            />
                            <span className="ml-2 text-sm text-gray-700">
                              Index-linked
                            </span>
                          </label>
                        </div>
                      </div>

                      {inputs.postIncomeRollUpType === 'fixed' ? (
                        <InputField
                          label="Roll-Up Rate (%)"
                          id="postIncomeRollUpRate"
                          type="number"
                          value={inputs.postIncomeRollUpRate}
                          onChange={(value) =>
                            handleInputChange('postIncomeRollUpRate', value)
                          }
                          min="1"
                          max="3"
                          step="0.1"
                          tooltip="Annual percentage increase to income base after income starts"
                        />
                      ) : (
                        <div className="text-sm text-gray-600 p-3 bg-blue-50 rounded-md">
                          Using participation rate ({inputs.participationRate}%)
                          and cap ({inputs.annualCap}%) for index-linked roll-up
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Aggressive Market-Linked Reset (Option C) */}
                <div className="mb-4">
                  <Toggle
                    label="Aggressive Market-Linked Reset (Advanced)"
                    checked={inputs.aggressiveMarketLinkedReset}
                    onChange={(checked) =>
                      setInputs((prev) => ({
                        ...prev,
                        aggressiveMarketLinkedReset: checked,
                        // Disable other options if this one is enabled
                        marketLinkedIncomeReset: checked
                          ? false
                          : prev.marketLinkedIncomeReset,
                        postIncomeRollUp: checked
                          ? false
                          : prev.postIncomeRollUp,
                        increasingIncomeRider: checked
                          ? false
                          : prev.increasingIncomeRider,
                      }))
                    }
                    tooltip="Illustrative. Higher income potential but not guaranteed in most real FIA products."
                  />
                  <p className="mt-2 text-sm text-gray-600">
                    Income can increase if account value outperforms income
                    base.
                  </p>

                  {inputs.aggressiveMarketLinkedReset && (
                    <div className="mt-3">
                      <InputField
                        label="Reset Factor (%)"
                        id="aggressiveResetFactor"
                        type="number"
                        value={inputs.aggressiveResetFactor}
                        onChange={(value) =>
                          handleInputChange('aggressiveResetFactor', value)
                        }
                        min="50"
                        max="150"
                        step="1"
                        tooltip="Percentage of income base that account value must exceed to trigger reset"
                      />
                      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mt-3">
                        <div className="flex">
                          <div className="shrink-0">
                            <svg
                              className="h-5 w-5 text-yellow-400"
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                            >
                              <path
                                fillRule="evenodd"
                                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </div>
                          <div className="ml-3">
                            <p className="text-sm text-yellow-700">
                              ⚠️ Illustrative feature. Higher income potential
                              but not guaranteed in most real FIA products.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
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
                <SummaryCard
                  title="Income Start Year"
                  value={summary.incomeStartYear}
                  description="When your income payments begin"
                  tooltip="The year when income payments start based on your accumulation period"
                  isCurrency={false}
                />

                <SummaryCard
                  title="Monthly Income"
                  value={summary.monthlyIncome}
                  description="Guaranteed monthly payment"
                  tooltip="Your guaranteed monthly income payment (first year shown)"
                  hasIncreasingIncome={summary.hasIncreasingIncome}
                />

                <SummaryCard
                  title="Annual Income"
                  value={summary.annualIncome}
                  description="Total yearly payment"
                  tooltip="Your guaranteed annual income payment (first year shown)"
                  hasIncreasingIncome={summary.hasIncreasingIncome}
                />
              </div>

              <div className="mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Income Model: {summary.incomeType}
                </h3>
                <p className="text-sm text-gray-600">
                  {inputs.incomeModel === 'flat' &&
                    'Your guaranteed income amount stays the same throughout your lifetime, based on your income base when payments begin.'}
                  {inputs.incomeModel === 'step-up' &&
                    'Your guaranteed income base increases each year during the accumulation phase, but your actual income payments remain level once they begin.'}
                  {inputs.incomeModel === 'step-up-with-reset' &&
                    'Your guaranteed income base increases each year during the accumulation phase, and after income begins, your income may increase annually based on market performance (not guaranteed).'}
                </p>
              </div>

              <ExportControls
                projections={projections}
                title="Fixed Indexed Annuity Projection"
                calculatorType="fia"
                inputs={inputs}
              />
            </div>

            <div className="bg-white shadow rounded-lg p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  Projection Table
                </h2>
                <div className="text-sm text-gray-500">
                  Showing {projections.length} years
                </div>
              </div>

              <ProjectionTable projections={projections} inputs={inputs} />
            </div>

            <div className="bg-white shadow rounded-lg p-6 mt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Educational Resources
              </h2>
              <ExplanationPanel
                currentExplanation={currentExplanation}
                onExplanationChange={setCurrentExplanation}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
