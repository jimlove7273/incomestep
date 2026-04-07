"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useAuth } from "../../../context/authContext";
import { useRouter } from "next/navigation";
import {
  calculateProductScores,
  getBestMatch,
  getSecondBestMatch,
} from "../../../lib/scoring";
import Header from "../../../components/Header";
import { useSearchParams } from "next/navigation";

function HelpMeChooseResultsContent() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, router]);

  // Get answers from query parameters
  const searchParams = useSearchParams();

  const wantsLifetimeIncome =
    searchParams.get("wantsLifetimeIncome") === "true";
  const incomeStartTimeframe =
    (searchParams.get("incomeStartTimeframe") as
      | "flexible"
      | "soon"
      | "later") || "flexible";
  const marketLinkedPreference =
    searchParams.get("marketLinkedPreference") === "true";
  const guaranteePreference =
    (searchParams.get("guaranteePreference") as "high" | "medium" | "low") ||
    "medium";
  const priority =
    (searchParams.get("priority") as
      | "stability"
      | "highest-income"
      | "flexibility") || "stability";

  const answers = {
    wantsLifetimeIncome,
    incomeStartTimeframe,
    marketLinkedPreference,
    guaranteePreference,
    priority,
  };

  const scores = calculateProductScores(answers);
  const bestMatch = getBestMatch(scores);
  const secondBestMatch = getSecondBestMatch(scores);

  // Product information for recommendations
  const productInfo: Record<
    string,
    {
      name: string;
      description: string;
      pros: string[];
      cons: string[];
      route: string;
    }
  > = {
    fia: {
      name: "Fixed Indexed Annuity",
      description:
        "Market-linked growth with downside protection and optional lifetime income",
      pros: [
        "Market upside potential",
        "Principal protection",
        "Flexible income options",
      ],
      cons: ["Complexity", "Caps and spreads", "Surrender charges"],
      route: "/calculator/fia",
    },
    fixed: {
      name: "Fixed Annuity",
      description: "Guaranteed interest rate with predictable growth",
      pros: [
        "Predictable returns",
        "Principal guarantee",
        "Simple to understand",
      ],
      cons: ["Lower potential returns", "Interest rate risk", "Inflation risk"],
      route: "/calculator/fixed",
    },
    myga: {
      name: "MYGA",
      description: "Locked-in guaranteed growth for a fixed term",
      pros: ["Guaranteed rate", "No market risk", "FDIC-like protection"],
      cons: ["Rate never changes", "Limited flexibility", "Opportunity cost"],
      route: "/calculator/myga",
    },
    dia: {
      name: "Deferred Income Annuity",
      description: "Guaranteed lifetime income starting in the future",
      pros: [
        "Lifetime income guarantee",
        "High payout rates",
        "Longevity protection",
      ],
      cons: [
        "No access to funds",
        "No death benefit (life only)",
        "Inflation risk",
      ],
      route: "/calculator/dia",
    },
  };

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="Your Recommendations" />

      <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Based on your answers, here are our recommendations
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            We{`'`}ve analyzed your preferences and matched them to the annuity
            types that best fit your needs.
          </p>
        </div>

        {/* Best Match */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-12 transition-all duration-300 hover:shadow-2xl">
          <div className="px-6 py-8 sm:p-10">
            <div className="flex items-start">
              <div className="shrink-0">
                <div className="bg-yellow-100 rounded-lg p-3">
                  <svg
                    className="h-8 w-8 text-yellow-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
              </div>
              <div className="ml-6 grow">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      🥇 Best Match: {productInfo[bestMatch]?.name}
                    </h3>
                    <p className="text-gray-600 mb-6 max-w-2xl">
                      {productInfo[bestMatch]?.description}
                    </p>
                  </div>
                  <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                    Score: {scores[bestMatch as keyof typeof scores]}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div>
                    <h4 className="font-semibold text-green-700 mb-2">Pros</h4>
                    <ul className="space-y-2">
                      {productInfo[bestMatch]?.pros.map(
                        (pro: string, index: number) => (
                          <li key={index} className="flex items-start">
                            <svg
                              className="h-5 w-5 text-green-500 mr-2 mt-0.5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M5 13l4 4L19 7"
                              />
                            </svg>
                            <span className="text-gray-700">{pro}</span>
                          </li>
                        ),
                      )}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-red-700 mb-2">
                      Considerations
                    </h4>
                    <ul className="space-y-2">
                      {productInfo[bestMatch]?.cons.map(
                        (con: string, index: number) => (
                          <li key={index} className="flex items-start">
                            <svg
                              className="h-5 w-5 text-red-500 mr-2 mt-0.5"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M6 18L18 6M6 6l12 12"
                              />
                            </svg>
                            <span className="text-gray-700">{con}</span>
                          </li>
                        ),
                      )}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4">
                  <button
                    onClick={() => router.push(productInfo[bestMatch]?.route)}
                    className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                  >
                    Go to Calculator
                    <svg
                      className="ml-2 -mr-1 h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </button>
                  <button
                    onClick={() => router.push("/dashboard")}
                    className="inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                  >
                    Compare with Others
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Second Best Match */}
        {secondBestMatch && (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden transition-all duration-300 hover:shadow-2xl">
            <div className="px-6 py-8 sm:p-10">
              <div className="flex items-start">
                <div className="shrink-0">
                  <div className="bg-gray-100 rounded-lg p-3">
                    <svg
                      className="h-8 w-8 text-gray-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                </div>
                <div className="ml-6 grow">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">
                        🥈 Alternative Option:{" "}
                        {productInfo[secondBestMatch]?.name}
                      </h3>
                      <p className="text-gray-600 mb-6 max-w-2xl">
                        {productInfo[secondBestMatch]?.description}
                      </p>
                    </div>
                    <div className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm font-medium">
                      Score: {scores[secondBestMatch as keyof typeof scores]}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <div>
                      <h4 className="font-semibold text-green-700 mb-2">
                        Pros
                      </h4>
                      <ul className="space-y-2">
                        {productInfo[secondBestMatch]?.pros.map(
                          (pro: string, index: number) => (
                            <li key={index} className="flex items-start">
                              <svg
                                className="h-5 w-5 text-green-500 mr-2 mt-0.5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                              <span className="text-gray-700">{pro}</span>
                            </li>
                          ),
                        )}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-red-700 mb-2">
                        Considerations
                      </h4>
                      <ul className="space-y-2">
                        {productInfo[secondBestMatch]?.cons.map(
                          (con: string, index: number) => (
                            <li key={index} className="flex items-start">
                              <svg
                                className="h-5 w-5 text-red-500 mr-2 mt-0.5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M6 18L18 6M6 6l12 12"
                                />
                              </svg>
                              <span className="text-gray-700">{con}</span>
                            </li>
                          ),
                        )}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4">
                    <button
                      onClick={() =>
                        router.push(productInfo[secondBestMatch]?.route)
                      }
                      className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                    >
                      Go to Calculator
                      <svg
                        className="ml-2 -mr-1 h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </button>
                    <button
                      onClick={() => router.push("/dashboard")}
                      className="inline-flex items-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                    >
                      Compare with Others
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* All Scores */}
        <div className="mt-12 bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="px-6 py-8 sm:p-10">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">
              How We Scored Each Option
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {Object.entries(scores).map(([product, score]) => (
                <div
                  key={product}
                  className={`border rounded-xl p-6 transition-all duration-200 ${
                    product === bestMatch
                      ? "border-yellow-300 bg-yellow-50"
                      : product === secondBestMatch
                        ? "border-gray-300 bg-gray-50"
                        : "border-gray-200"
                  }`}
                >
                  <h4 className="font-semibold text-gray-900 mb-2">
                    {productInfo[product]?.name}
                  </h4>
                  <div className="flex items-center justify-between">
                    <span className="text-3xl font-bold text-blue-600">
                      {score}
                    </span>
                    {product === bestMatch && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        Best Match
                      </span>
                    )}
                    {product === secondBestMatch && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        Alternative
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mt-2">
                    {productInfo[product]?.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function HelpMeChooseResults() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 p-8">
          <p className="text-gray-500">Loading...</p>
        </div>
      }
    >
      <HelpMeChooseResultsContent />
    </Suspense>
  );
}
