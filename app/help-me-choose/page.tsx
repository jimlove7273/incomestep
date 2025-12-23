'use client';

import React, { useState } from 'react';
import { useAuth } from '../../context/authContext';
import { useRouter } from 'next/navigation';
import {
  QuestionAnswers,
  calculateProductScores,
  getBestMatch,
  getSecondBestMatch,
} from '../../lib/scoring';
import Link from 'next/link';

export default function HelpMeChoose() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  // Redirect to login if not authenticated
  React.useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  const [currentStep, setCurrentStep] = useState(1);
  const [answers, setAnswers] = useState<QuestionAnswers>({
    wantsLifetimeIncome: false,
    incomeStartTimeframe: 'flexible',
    marketLinkedPreference: false,
    guaranteePreference: 'medium',
    priority: 'stability',
  });

  const totalSteps = 5;

  const handleAnswerChange = (
    question: keyof QuestionAnswers,
    value:
      | boolean
      | 'soon'
      | 'later'
      | 'flexible'
      | 'high'
      | 'medium'
      | 'low'
      | 'highest-income'
      | 'stability'
      | 'flexibility',
  ) => {
    setAnswers((prev) => ({
      ...prev,
      [question]: value,
    }));
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {
    // Navigate to results page with answers as query params or state
    router.push('/help-me-choose/results');
  };

  if (!isAuthenticated) {
    return null;
  }

  // Product information for recommendations
  const productInfo = {
    fia: {
      name: 'Fixed Indexed Annuity',
      description:
        'Market-linked growth with downside protection and optional lifetime income',
      pros: [
        'Market upside potential',
        'Principal protection',
        'Flexible income options',
      ],
      cons: ['Complexity', 'Caps and spreads', 'Surrender charges'],
    },
    fixed: {
      name: 'Fixed Annuity',
      description: 'Guaranteed interest rate with predictable growth',
      pros: [
        'Predictable returns',
        'Principal guarantee',
        'Simple to understand',
      ],
      cons: ['Lower potential returns', 'Interest rate risk', 'Inflation risk'],
    },
    myga: {
      name: 'MYGA',
      description: 'Locked-in guaranteed growth for a fixed term',
      pros: ['Guaranteed rate', 'No market risk', 'FDIC-like protection'],
      cons: ['Rate never changes', 'Limited flexibility', 'Opportunity cost'],
    },
    dia: {
      name: 'Deferred Income Annuity',
      description: 'Guaranteed lifetime income starting in the future',
      pros: [
        'Lifetime income guarantee',
        'High payout rates',
        'Longevity protection',
      ],
      cons: [
        'No access to funds',
        'No death benefit (life only)',
        'Inflation risk',
      ],
    },
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">Help Me Choose</h1>
            <button
              onClick={() => router.push('/dashboard')}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg p-6">
          {/* Progress bar */}
          <div className="mb-8">
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                Question {currentStep} of {totalSteps}
              </span>
              <span className="text-sm font-medium text-gray-700">
                {Math.round((currentStep / totalSteps) * 100)}% Complete
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className="bg-blue-600 h-2.5 rounded-full"
                style={{ width: `${(currentStep / totalSteps) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Question Content */}
          <div className="mb-8">
            {currentStep === 1 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Do you want lifetime income or just growth?
                </h2>
                <div className="space-y-4">
                  <button
                    onClick={() =>
                      handleAnswerChange('wantsLifetimeIncome', true)
                    }
                    className={`w-full text-left p-4 rounded-lg border-2 ${
                      answers.wantsLifetimeIncome
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`shrink-0 h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${
                          answers.wantsLifetimeIncome
                            ? 'border-blue-500 bg-blue-500'
                            : 'border-gray-300'
                        }`}
                      >
                        {answers.wantsLifetimeIncome && (
                          <svg
                            className="h-3 w-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">
                          Lifetime Income
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          I want guaranteed income for life, even if I live
                          longer than expected
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() =>
                      handleAnswerChange('wantsLifetimeIncome', false)
                    }
                    className={`w-full text-left p-4 rounded-lg border-2 ${
                      !answers.wantsLifetimeIncome
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`shrink-0 h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${
                          !answers.wantsLifetimeIncome
                            ? 'border-blue-500 bg-blue-500'
                            : 'border-gray-300'
                        }`}
                      >
                        {!answers.wantsLifetimeIncome && (
                          <svg
                            className="h-3 w-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">
                          Growth Only
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          I just want my money to grow and will handle income
                          needs separately
                        </p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  When do you want income to start?
                </h2>
                <div className="space-y-4">
                  <button
                    onClick={() =>
                      handleAnswerChange('incomeStartTimeframe', 'soon')
                    }
                    className={`w-full text-left p-4 rounded-lg border-2 ${
                      answers.incomeStartTimeframe === 'soon'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`shrink-0 h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${
                          answers.incomeStartTimeframe === 'soon'
                            ? 'border-blue-500 bg-blue-500'
                            : 'border-gray-300'
                        }`}
                      >
                        {answers.incomeStartTimeframe === 'soon' && (
                          <svg
                            className="h-3 w-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">
                          Soon (Within 5 years)
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          I need or want income payments to start relatively
                          soon
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() =>
                      handleAnswerChange('incomeStartTimeframe', 'later')
                    }
                    className={`w-full text-left p-4 rounded-lg border-2 ${
                      answers.incomeStartTimeframe === 'later'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`shrink-0 h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${
                          answers.incomeStartTimeframe === 'later'
                            ? 'border-blue-500 bg-blue-500'
                            : 'border-gray-300'
                        }`}
                      >
                        {answers.incomeStartTimeframe === 'later' && (
                          <svg
                            className="h-3 w-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">
                          Later (More than 5 years)
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          I&apos;m planning for future income needs, like
                          retirement
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() =>
                      handleAnswerChange('incomeStartTimeframe', 'flexible')
                    }
                    className={`w-full text-left p-4 rounded-lg border-2 ${
                      answers.incomeStartTimeframe === 'flexible'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`shrink-0 h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${
                          answers.incomeStartTimeframe === 'flexible'
                            ? 'border-blue-500 bg-blue-500'
                            : 'border-gray-300'
                        }`}
                      >
                        {answers.incomeStartTimeframe === 'flexible' && (
                          <svg
                            className="h-3 w-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">Flexible</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          I want options to adjust when income starts based on
                          my situation
                        </p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Are you okay with market-linked returns?
                </h2>
                <div className="space-y-4">
                  <button
                    onClick={() =>
                      handleAnswerChange('marketLinkedPreference', true)
                    }
                    className={`w-full text-left p-4 rounded-lg border-2 ${
                      answers.marketLinkedPreference
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`shrink-0 h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${
                          answers.marketLinkedPreference
                            ? 'border-blue-500 bg-blue-500'
                            : 'border-gray-300'
                        }`}
                      >
                        {answers.marketLinkedPreference && (
                          <svg
                            className="h-3 w-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">
                          Yes, I&apos;m comfortable with market exposure
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          I want the potential for higher returns linked to
                          market performance, with protection from losses
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() =>
                      handleAnswerChange('marketLinkedPreference', false)
                    }
                    className={`w-full text-left p-4 rounded-lg border-2 ${
                      !answers.marketLinkedPreference
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`shrink-0 h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${
                          !answers.marketLinkedPreference
                            ? 'border-blue-500 bg-blue-500'
                            : 'border-gray-300'
                        }`}
                      >
                        {!answers.marketLinkedPreference && (
                          <svg
                            className="h-3 w-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">
                          No, I prefer guaranteed returns
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          I want predictable, guaranteed returns without market
                          risk
                        </p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {currentStep === 4 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  How important are guarantees to you?
                </h2>
                <div className="space-y-4">
                  <button
                    onClick={() =>
                      handleAnswerChange('guaranteePreference', 'high')
                    }
                    className={`w-full text-left p-4 rounded-lg border-2 ${
                      answers.guaranteePreference === 'high'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`shrink-0 h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${
                          answers.guaranteePreference === 'high'
                            ? 'border-blue-500 bg-blue-500'
                            : 'border-gray-300'
                        }`}
                      >
                        {answers.guaranteePreference === 'high' && (
                          <svg
                            className="h-3 w-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">
                          Very Important
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          I need strong guarantees on my principal and/or
                          returns
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() =>
                      handleAnswerChange('guaranteePreference', 'medium')
                    }
                    className={`w-full text-left p-4 rounded-lg border-2 ${
                      answers.guaranteePreference === 'medium'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`shrink-0 h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${
                          answers.guaranteePreference === 'medium'
                            ? 'border-blue-500 bg-blue-500'
                            : 'border-gray-300'
                        }`}
                      >
                        {answers.guaranteePreference === 'medium' && (
                          <svg
                            className="h-3 w-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">
                          Moderately Important
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          I like some guarantees but am willing to accept some
                          risk for higher potential
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() =>
                      handleAnswerChange('guaranteePreference', 'low')
                    }
                    className={`w-full text-left p-4 rounded-lg border-2 ${
                      answers.guaranteePreference === 'low'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`shrink-0 h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${
                          answers.guaranteePreference === 'low'
                            ? 'border-blue-500 bg-blue-500'
                            : 'border-gray-300'
                        }`}
                      >
                        {answers.guaranteePreference === 'low' && (
                          <svg
                            className="h-3 w-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">
                          Less Important
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          I&apos;m willing to accept more risk for higher
                          potential returns
                        </p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {currentStep === 5 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  What matters most to you?
                </h2>
                <div className="space-y-4">
                  <button
                    onClick={() =>
                      handleAnswerChange('priority', 'highest-income')
                    }
                    className={`w-full text-left p-4 rounded-lg border-2 ${
                      answers.priority === 'highest-income'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`shrink-0 h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${
                          answers.priority === 'highest-income'
                            ? 'border-blue-500 bg-blue-500'
                            : 'border-gray-300'
                        }`}
                      >
                        {answers.priority === 'highest-income' && (
                          <svg
                            className="h-3 w-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">
                          Highest Possible Income
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          I want to maximize my income potential, even if it
                          means accepting more risk
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleAnswerChange('priority', 'stability')}
                    className={`w-full text-left p-4 rounded-lg border-2 ${
                      answers.priority === 'stability'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`shrink-0 h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${
                          answers.priority === 'stability'
                            ? 'border-blue-500 bg-blue-500'
                            : 'border-gray-300'
                        }`}
                      >
                        {answers.priority === 'stability' && (
                          <svg
                            className="h-3 w-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">Stability</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          I want predictable, stable returns with minimal risk
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    onClick={() =>
                      handleAnswerChange('priority', 'flexibility')
                    }
                    className={`w-full text-left p-4 rounded-lg border-2 ${
                      answers.priority === 'flexibility'
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center">
                      <div
                        className={`shrink-0 h-5 w-5 rounded-full border flex items-center justify-center mr-3 ${
                          answers.priority === 'flexibility'
                            ? 'border-blue-500 bg-blue-500'
                            : 'border-gray-300'
                        }`}
                      >
                        {answers.priority === 'flexibility' && (
                          <svg
                            className="h-3 w-3 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={3}
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">
                          Flexibility
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          I want options to adjust my strategy based on changing
                          circumstances
                        </p>
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between">
            <button
              onClick={handlePrevious}
              disabled={currentStep === 1}
              className={`px-6 py-2 rounded-md font-medium ${
                currentStep === 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Previous
            </button>

            {currentStep < totalSteps ? (
              <button
                onClick={handleNext}
                className="px-6 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="px-6 py-2 bg-green-600 text-white rounded-md font-medium hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                See Recommendations
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
