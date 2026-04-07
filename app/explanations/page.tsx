"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { FixedAnnuityInputs, MygaInputs, DiaInputs } from "../../types/annuity";
import { calculateFixedAnnuity } from "../../lib/calculations/fixedAnnuity";
import { calculateMyga } from "../../lib/calculations/myga";
import { calculateDia } from "../../lib/calculations/dia";
import { calculateFiaProjections } from "../../lib/fiaCalculator";
import { FiaInputs } from "../../types/fia";
import { AnnuityYearlyProjection, AnnuitySummary } from "../../types/annuity";

// Explanation sheet component
const ExplanationSheet = () => {
  const searchParams = useSearchParams();
  const calculatorType = searchParams.get("type");
  const inputsParam = searchParams.get("inputs");

  if (!calculatorType || !inputsParam) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-lg">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
          <p className="text-gray-700">
            Missing calculator type or inputs parameters. Please return to the
            calculator and try again.
          </p>
        </div>
      </div>
    );
  }

  // Parse inputs
  let inputs: FixedAnnuityInputs | MygaInputs | DiaInputs | FiaInputs;
  try {
    inputs = JSON.parse(decodeURIComponent(inputsParam));
  } catch (e) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-lg">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
          <p className="text-gray-700">
            Invalid inputs data. Please return to the calculator and try again.
          </p>
        </div>
      </div>
    );
  }

  // Calculate based on type
  let projections: AnnuityYearlyProjection[] = [];
  let summary: AnnuitySummary = {};

  switch (calculatorType) {
    case "fixed":
      const fixedResult = calculateFixedAnnuity(inputs as FixedAnnuityInputs);
      projections = fixedResult.projections;
      summary = fixedResult.summary;
      break;
    case "myga":
      const mygaResult = calculateMyga(inputs as MygaInputs);
      projections = mygaResult.projections;
      summary = mygaResult.summary;
      break;
    case "dia":
      const diaResult = calculateDia(inputs as DiaInputs);
      projections = diaResult.projections;
      summary = diaResult.summary;
      break;
    case "fia":
      const fiaResult = calculateFiaProjections(inputs as FiaInputs);
      projections = fiaResult.projections;
      // Convert FIA summary to AnnuitySummary format
      summary = {
        finalAccountValue: fiaResult.summary.annualIncome, // Using annual income as a placeholder since FIA is different
        effectiveAnnualYield: undefined, // FIA doesn't have this concept
        startingMonthlyIncome: fiaResult.summary.monthlyIncome,
        startingAnnualIncome: fiaResult.summary.annualIncome,
        deferralYears: (inputs as FiaInputs).yearsBeforeIncomeStarts,
      };
      break;
    default:
      return (
        <div className="min-h-screen bg-gray-50 p-8">
          <div className="max-w-4xl mx-auto bg-white p-8 rounded-lg shadow-lg">
            <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
            <p className="text-gray-700">
              Unknown calculator type. Please return to the calculator and try
              again.
            </p>
          </div>
        </div>
      );
  }

  // Get current date
  const dateGenerated = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  // Render explanation based on type
  return (
    <div className="min-h-screen bg-gray-50 p-4 print:p-0">
      <style jsx global>{`
        @media print {
          body {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          @page {
            margin: 0.5in;
            size: A4;
          }

          .no-print {
            display: none !important;
          }

          .print-break-after {
            page-break-after: always;
          }

          .print-break-before {
            page-break-before: always;
          }

          .print-avoid-break {
            page-break-inside: avoid;
          }
        }
      `}</style>

      <div className="max-w-4xl mx-auto bg-white p-8 print:p-6 shadow-lg print:shadow-none print:break-inside-avoid">
        {/* Header */}
        <div className="mb-8 print:mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 print:text-2xl">
            {getAnnuityName(calculatorType)} Explanation Sheet
          </h1>
          <p className="text-gray-600 mb-4">Generated on {dateGenerated}</p>
          <div className="border-t border-gray-200 pt-4">
            <p className="text-sm text-gray-500 italic">
              This explanation sheet provides a plain-English breakdown of your{" "}
              {getAnnuityName(calculatorType).toLowerCase()} projection.
            </p>
          </div>
        </div>

        {/* Section 1: What This Projection Shows */}
        <Section title="What This Projection Shows">
          <p className="mb-4">
            This page explains how your{" "}
            {getAnnuityName(calculatorType).toLowerCase()} results were
            estimated based on the inputs you selected.
          </p>
          {calculatorType === "fia" && (
            <p className="mb-4">
              Your monthly income represents the guaranteed payments you could
              receive after your accumulation period ends. These payments can
              last for life or for a specific period depending on your payout
              option.
            </p>
          )}
          {calculatorType === "fixed" && (
            <p className="mb-4">
              Your account value shows how your investment grows over time with
              a guaranteed fixed interest rate. The final value is what your
              account will be worth after the term.
            </p>
          )}
          {calculatorType === "myga" && (
            <p className="mb-4">
              Your account value shows how your investment grows over time with
              a guaranteed fixed interest rate. The final value is what your
              account will be worth after the guarantee period.
            </p>
          )}
          {calculatorType === "dia" && (
            <p className="mb-4">
              Your monthly income represents the guaranteed payments that will
              start at your chosen income start age. These payments can last for
              life or for a specific period depending on your payout option.
            </p>
          )}
        </Section>

        {/* Section 2: Your Inputs (In Simple Words) */}
        <Section title="Your Inputs (In Simple Words)">
          {renderInputsExplanation(calculatorType, inputs)}
        </Section>

        {/* Section 3: How the Main Numbers Were Calculated */}
        <Section title="How the Main Numbers Were Calculated">
          {renderCalculationExplanation(calculatorType, inputs, summary)}
        </Section>

        {/* Section 4: A Simple Way to Think About the Math */}
        <Section title="A Simple Way to Think About the Math">
          {renderSimpleMathExplanation(calculatorType, inputs, summary)}
        </Section>

        {/* Section 5: Why This Makes Sense */}
        <Section title="Why This Makes Sense">
          {renderWhyThisMakesSense(calculatorType, inputs, summary)}
        </Section>

        {/* Section 6: Why Your Income Changes (or Doesn't) */}
        <Section title="Why Your Income Changes (or Doesn't)">
          {renderIncomeChangeExplanation(calculatorType, inputs, summary)}
        </Section>

        {/* Section 7: Important Notes */}
        <Section title="Important Notes">
          <ul className="list-disc pl-6 space-y-2">
            <li>
              Projections are estimates based on current assumptions and do not
              represent guarantees. Actual results may vary.
            </li>
            <li>
              Real insurance contracts vary by insurance carrier. This tool is
              for educational purposes only.
            </li>
            <li>
              Additional riders or features may reduce growth or income in
              actual contracts.
            </li>
            <li>
              This tool is educational and should not be considered financial
              advice.
            </li>
            <li>
              Consult with a qualified financial professional before making any
              decisions.
            </li>
          </ul>
        </Section>

        {/* Print instructions */}
        <div className="mt-8 pt-6 border-t border-gray-200 no-print">
          <button
            onClick={() => window.print()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            Print Explanation Sheet
          </button>
          <p className="mt-2 text-sm text-gray-500">
            Use your browser&apos;s print function (Ctrl+P or Cmd+P) to save as
            PDF or print.
          </p>
        </div>
      </div>
    </div>
  );
};

// Helper function to get annuity name
const getAnnuityName = (type: string): string => {
  switch (type) {
    case "fixed":
      return "Fixed Annuity";
    case "myga":
      return "MYGA (Multi-Year Guarantee Annuity)";
    case "dia":
      return "Deferred Income Annuity";
    case "fia":
      return "Fixed Indexed Annuity";
    default:
      return "Annuity";
  }
};

// Helper function to render inputs explanation
const renderInputsExplanation = (
  type: string,
  inputs: FixedAnnuityInputs | MygaInputs | DiaInputs | FiaInputs,
) => {
  switch (type) {
    case "fixed":
      return (
        <div className="space-y-2">
          <p className="font-medium">
            You invested{" "}
            <span className="font-bold">
              $
              {(
                inputs as FixedAnnuityInputs
              ).initialInvestment?.toLocaleString()}
            </span>
          </p>
          <p className="text-sm text-gray-600">
            This is the amount you initially put into the annuity.
          </p>

          <p className="font-medium mt-3">
            Your annual interest rate is{" "}
            <span className="font-bold">
              {(inputs as FixedAnnuityInputs).annualInterestRate}%
            </span>
          </p>
          <p className="text-sm text-gray-600">
            This is the fixed rate of growth you&apos;ll earn each year.
          </p>

          <p className="font-medium mt-3">
            Your term length is{" "}
            <span className="font-bold">
              {(inputs as FixedAnnuityInputs).termLength} years
            </span>
          </p>
          <p className="text-sm text-gray-600">
            This is how long your money will grow at the fixed rate.
          </p>
        </div>
      );
    case "myga":
      return (
        <div className="space-y-2">
          <p className="font-medium">
            You invested{" "}
            <span className="font-bold">
              ${(inputs as MygaInputs).initialInvestment?.toLocaleString()}
            </span>
          </p>
          <p className="text-sm text-gray-600">
            This is the amount you initially put into the MYGA.
          </p>

          <p className="font-medium mt-3">
            Your guaranteed rate is{" "}
            <span className="font-bold">
              {(inputs as MygaInputs).guaranteedRate}%
            </span>
          </p>
          <p className="text-sm text-gray-600">
            This is the fixed rate of growth that will not change during the
            guarantee period.
          </p>

          <p className="font-medium mt-3">
            Your guarantee period is{" "}
            <span className="font-bold">
              {(inputs as MygaInputs).guaranteePeriod} years
            </span>
          </p>
          <p className="text-sm text-gray-600">
            This is how long the guaranteed rate will apply.
          </p>
        </div>
      );
    case "dia":
      return (
        <div className="space-y-2">
          <p className="font-medium">
            You invested{" "}
            <span className="font-bold">
              ${(inputs as DiaInputs).initialInvestment?.toLocaleString()}
            </span>
          </p>
          <p className="text-sm text-gray-600">
            This is the amount you initially put into the DIA.
          </p>

          <p className="font-medium mt-3">
            Your current age is{" "}
            <span className="font-bold">
              {(inputs as DiaInputs).currentAge} years
            </span>
          </p>
          <p className="text-sm text-gray-600">
            This helps determine when your income will start.
          </p>

          <p className="font-medium mt-3">
            Your income starts at age{" "}
            <span className="font-bold">
              {(inputs as DiaInputs).incomeStartAge}
            </span>
          </p>
          <p className="text-sm text-gray-600">
            This is when you will begin receiving monthly payments.
          </p>

          <p className="font-medium mt-3">
            Your payout option is{" "}
            <span className="font-bold">
              {formatPayoutOption((inputs as DiaInputs).payoutOption)}
            </span>
          </p>
          <p className="text-sm text-gray-600">
            This determines how long your payments will last.
          </p>

          {(inputs as DiaInputs).colaRider && (
            <>
              <p className="font-medium mt-3">
                You added a COLA rider at{" "}
                <span className="font-bold">
                  {(inputs as DiaInputs).colaRate}%
                </span>
              </p>
              <p className="text-sm text-gray-600">
                This means your income will increase annually to help keep up
                with inflation.
              </p>
            </>
          )}
        </div>
      );
    case "fia":
      return (
        <div className="space-y-2">
          <p className="font-medium">
            Your initial deposit was{" "}
            <span className="font-bold">
              ${(inputs as FiaInputs).initialDeposit?.toLocaleString()}
            </span>
          </p>
          <p className="text-sm text-gray-600">
            This is the amount you initially put into the annuity.
          </p>

          <p className="font-medium mt-3">
            Your bonus percentage is{" "}
            <span className="font-bold">
              {(inputs as FiaInputs).bonusPercentage}%
            </span>
          </p>
          <p className="text-sm text-gray-600">
            This is extra money the insurance company adds to your account as an
            incentive.
          </p>

          <p className="font-medium mt-3">
            Your participation rate is{" "}
            <span className="font-bold">
              {(inputs as FiaInputs).participationRate}%
            </span>
          </p>
          <p className="text-sm text-gray-600">
            This determines what portion of an index&apos;s growth you receive.
          </p>

          <p className="font-medium mt-3">
            Your annual cap is{" "}
            <span className="font-bold">
              {(inputs as FiaInputs).annualCap}%
            </span>
          </p>
          <p className="text-sm text-gray-600">
            This is the maximum interest you can earn in any single year.
          </p>

          <p className="font-medium mt-3">
            Your income starts after{" "}
            <span className="font-bold">
              {(inputs as FiaInputs).yearsBeforeIncomeStarts} years
            </span>
          </p>
          <p className="text-sm text-gray-600">
            This is how long your money will grow before payments begin.
          </p>

          <p className="font-medium mt-3">
            Your income model is{" "}
            <span className="font-bold">
              {formatIncomeModel((inputs as FiaInputs).incomeModel)}
            </span>
          </p>
          <p className="text-sm text-gray-600">
            This determines how your income base is calculated.
          </p>
        </div>
      );
    default:
      return <p>Inputs explanation not available.</p>;
  }
};

// Helper function to render simple math explanation
const renderSimpleMathExplanation = (
  type: string,
  inputs: FixedAnnuityInputs | MygaInputs | DiaInputs | FiaInputs,
  summary: AnnuitySummary,
) => {
  switch (type) {
    case "dia":
      return (
        <div className="space-y-2">
          <p>
            Here&apos;s a simple way to think about how your income is
            calculated:
          </p>
          <p>
            Your $ {(inputs as DiaInputs).initialInvestment?.toLocaleString()}{" "}
            deposit is converted into future guaranteed income. If we spread
            this amount over an estimated 25 years of payments:
          </p>
          <p className="font-bold">
            $ {(inputs as DiaInputs).initialInvestment?.toLocaleString()} ÷ (25
            years × 12 months) = ${" "}
            {Math.round(
              (inputs as DiaInputs).initialInvestment! / (25 * 12),
            ).toLocaleString()}{" "}
            per month
          </p>
          <p>
            However, because the insurance company earns interest on your money
            and pools longevity risk, your actual guaranteed income can be
            higher than this simple calculation.
          </p>
          {summary.startingMonthlyIncome && (inputs as DiaInputs).colaRider && (
            <div className="mt-4">
              <p className="font-medium">
                If you selected the COLA rider, your income will increase each
                year:
              </p>
              <p className="text-sm">
                Year 1: $ {summary.startingMonthlyIncome.toLocaleString()} per
                month
              </p>
              <p className="text-sm">
                Year 2: ${" "}
                {Math.round(
                  summary.startingMonthlyIncome! *
                    (1 + (inputs as DiaInputs).colaRate! / 100),
                ).toLocaleString()}{" "}
                per month ({(inputs as DiaInputs).colaRate}% increase)
              </p>
              <p className="text-sm">
                Year 3: ${" "}
                {Math.round(
                  summary.startingMonthlyIncome! *
                    Math.pow(1 + (inputs as DiaInputs).colaRate! / 100, 2),
                ).toLocaleString()}{" "}
                per month
              </p>
            </div>
          )}
          <p className="text-sm italic mt-2">
            Note: This is a conceptual example only and not the insurer&apos;s
            exact formula.
          </p>
        </div>
      );
    case "fixed":
      return (
        <div className="space-y-2">
          <p>Here&apos;s a simple way to think about how your money grows:</p>
          <p>
            Your ${" "}
            {(inputs as FixedAnnuityInputs).initialInvestment?.toLocaleString()}{" "}
            grows each year at the fixed rate:
          </p>
          <p className="font-bold">
            ${" "}
            {(inputs as FixedAnnuityInputs).initialInvestment?.toLocaleString()}{" "}
            × {(inputs as FixedAnnuityInputs).annualInterestRate}% = ${" "}
            {Math.round(
              ((inputs as FixedAnnuityInputs).initialInvestment! *
                (inputs as FixedAnnuityInputs).annualInterestRate!) /
                100,
            ).toLocaleString()}{" "}
            growth in the first year
          </p>
          <p>
            This growth is added to your account, and the next year&apos;s
            growth is calculated on the new total. This process repeats for each
            year of your term.
          </p>
          <p className="text-sm italic mt-2">
            Note: This is a conceptual example only and not the insurer&apos;s
            exact formula.
          </p>
        </div>
      );
    case "myga":
      return (
        <div className="space-y-2">
          <p>Here&apos;s a simple way to think about how your MYGA works:</p>
          <p>
            Your $ {(inputs as MygaInputs).initialInvestment?.toLocaleString()}{" "}
            grows each year at the guaranteed rate:
          </p>
          <p className="font-bold">
            $ {(inputs as MygaInputs).initialInvestment?.toLocaleString()} ×{" "}
            {(inputs as MygaInputs).guaranteedRate}% = ${" "}
            {Math.round(
              ((inputs as MygaInputs).initialInvestment! *
                (inputs as MygaInputs).guaranteedRate!) /
                100,
            ).toLocaleString()}{" "}
            growth in the first year
          </p>
          <p>
            This growth is added to your account, and the next year&apos;s
            growth is calculated on the new total. This process repeats for each
            year during the guarantee period, with the same guaranteed rate.
          </p>
          <p className="text-sm italic mt-2">
            Note: This is a conceptual example only and not the insurer&apos;s
            exact formula.
          </p>
        </div>
      );
    case "fia":
      return (
        <div className="space-y-2">
          <p>Here&apos;s a simple way to think about how your FIA works:</p>
          <p>
            Your account value grows based on index performance with
            participation rate and cap limits:
          </p>
          <p className="font-bold">
            Index return: 8% × Participation rate: 80% = 6.4% potential growth
          </p>
          <p className="font-bold">
            But with a 6% cap → Final credited rate = 6%
          </p>
          <p>For your income calculation:</p>
          <p className="font-bold">
            Income Base: ${" "}
            {summary.startingAnnualIncome
              ? Math.round(
                  summary.startingAnnualIncome! /
                    ((inputs as FiaInputs).payoutRate! / 100),
                ).toLocaleString()
              : "N/A"}{" "}
            × Payout Rate: {(inputs as FiaInputs).payoutRate}% = ${" "}
            {summary.startingAnnualIncome?.toLocaleString()} per year
          </p>
          <p>
            This equals $ {summary.startingMonthlyIncome?.toLocaleString()} per
            month.
          </p>
          <p className="text-sm italic mt-2">
            Note: This is a conceptual example only and not the insurer&apos;s
            exact formula.
          </p>
        </div>
      );
    default:
      return <p>Simple math explanation not available.</p>;
  }
};

// Helper function to render why this makes sense
const renderWhyThisMakesSense = (
  type: string,
  inputs: FixedAnnuityInputs | MygaInputs | DiaInputs | FiaInputs,
  summary: AnnuitySummary,
) => {
  switch (type) {
    case "dia":
      return (
        <p>
          This result makes sense because a Deferred Income Annuity turns a lump
          sum into guaranteed monthly payments. The longer you wait to start
          income, the higher the monthly payments typically are because the
          insurance company has more time to grow your money before payments
          begin. The insurance company pools risk across many people, which
          allows them to offer guaranteed payments that can be higher than what
          you might calculate with simple division.
        </p>
      );
    case "fixed":
      return (
        <p>
          This result makes sense because a Fixed Annuity provides predictable
          growth at a guaranteed rate. Your money compounds each year, meaning
          you earn interest on your interest, which helps your account grow
          faster over time. The longer your money stays invested, the more it
          benefits from this compounding effect.
        </p>
      );
    case "myga":
      return (
        <p>
          This result makes sense because a MYGA works like a long-term savings
          deal with a locked-in rate. Your money grows at the guaranteed rate
          each year, and because the rate is locked in for the entire term, you
          know exactly how much it will grow. This is similar to a Certificate
          of Deposit (CD) but with tax deferral benefits.
        </p>
      );
    case "fia":
      return (
        <p>
          This result makes sense because a Fixed Indexed Annuity provides
          growth linked to an index while protecting your principal. Your income
          is calculated based on your income base and payout rate. The income
          base can grow during the accumulation phase through step-ups or other
          features, which can result in higher income payments when you begin
          receiving them.
        </p>
      );
    default:
      return <p>Explanation not available.</p>;
  }
};

// Helper function to format payout option
const formatPayoutOption = (option: string): string => {
  switch (option) {
    case "life-only":
      return "Life Only";
    case "period-certain":
      return "Life + Period Certain";
    case "cash-refund":
      return "Life + Cash Refund";
    default:
      return option;
  }
};

// Helper function to format income model
const formatIncomeModel = (model: string): string => {
  switch (model) {
    case "flat":
      return "Flat Income";
    case "step-up":
      return "Step-Up Income";
    case "step-up-with-reset":
      return "Step-Up + Market-Linked Income Reset";
    default:
      return model;
  }
};

// Helper function to render calculation explanation
const renderCalculationExplanation = (
  type: string,
  inputs: FixedAnnuityInputs | MygaInputs | DiaInputs | FiaInputs,
  summary: AnnuitySummary,
) => {
  switch (type) {
    case "fixed":
      return (
        <div className="space-y-2">
          <p>
            Your account value grows by applying the fixed interest rate to your
            account balance each year. The interest is added to your account,
            and the next year&apos;s interest is calculated on the new total.
          </p>
          <p className="mt-2">
            The final account value is what your account will be worth at the
            end of the term.
          </p>
        </div>
      );
    case "myga":
      return (
        <div className="space-y-2">
          <p>
            Your account value grows by applying the guaranteed interest rate to
            your account balance each year. The interest is added to your
            account, and the next year&apos;s interest is calculated on the new
            total.
          </p>
          <p className="mt-2">
            The final account value is what your account will be worth at the
            end of the guarantee period.
          </p>
        </div>
      );
    case "dia":
      return (
        <div className="space-y-2">
          <p>
            Your monthly income is calculated by converting your initial
            investment into a stream of guaranteed payments that start at your
            chosen income start age.
          </p>
          <p className="mt-2">
            The insurance company calculates this based on your age, the length
            of time before payments start, and the payout option you selected.
          </p>
        </div>
      );
    case "fia":
      return (
        <div className="space-y-2">
          <p>
            Your account value grows based on the performance of a selected
            index, but your principal is protected. The insurance company
            applies a portion of the index&apos;s growth (determined by your
            participation rate) up to your annual cap.
          </p>
          <p className="mt-2">
            Your monthly income is calculated by applying the payout rate to
            your income base when payments begin.
          </p>
        </div>
      );
    default:
      return <p>Calculation explanation not available.</p>;
  }
};

// Helper function to render income change explanation
const renderIncomeChangeExplanation = (
  type: string,
  inputs: FixedAnnuityInputs | MygaInputs | DiaInputs | FiaInputs,
  summary: AnnuitySummary,
) => {
  switch (type) {
    case "fixed":
      return (
        <div className="space-y-2">
          <p>
            Your growth rate is fixed and will not change during the term. This
            means your account value will grow predictably at the same rate each
            year.
          </p>
          <p className="mt-2">
            There is no market impact on your growth rate - it remains the same
            regardless of market conditions.
          </p>
        </div>
      );
    case "myga":
      return (
        <div className="space-y-2">
          <p>
            Your interest rate is locked in for the entire guarantee period.
            This means your account value will grow predictably at the same rate
            each year.
          </p>
          <p className="mt-2">
            This is similar to a bank certificate of deposit (CD), but issued by
            an insurance company.
          </p>
        </div>
      );
    case "dia":
      return (
        <div className="space-y-2">
          <p>
            Your monthly income is determined upfront based on your inputs and
            will remain the same each month.
          </p>
          <p className="mt-2">
            If you selected the COLA rider, your income will increase annually
            by the specified percentage to help keep up with inflation.
          </p>
          <p className="mt-2">
            Waiting longer to start income usually means higher monthly
            payments.
          </p>
        </div>
      );
    case "fia":
      return (
        <div className="space-y-2">
          <p>
            Your account value growth is linked to an index, but your principal
            is protected from losses.
          </p>
          <p className="mt-2">
            If you selected Step-Up Income, your income base increases during
            the accumulation phase, but your actual income payments remain level
            after they begin.
          </p>
          <p className="mt-2">
            If you selected a Market-Linked Income Reset option, your income may
            increase after payments begin based on market performance (not
            guaranteed).
          </p>
          <p className="mt-2">
            The index does NOT mean your money is invested in stocks. Your
            principal is protected.
          </p>
        </div>
      );
    default:
      return <p>Income change explanation not available.</p>;
  }
};

// Section component
const Section: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <div className="mb-8 print:mb-6 print-avoid-break">
    <h2 className="text-xl font-semibold text-gray-800 mb-4 print:text-lg border-b border-gray-200 pb-2">
      {title}
    </h2>
    <div className="text-gray-700">{children}</div>
  </div>
);

export default function ExplanationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-50 p-8">
          <p className="text-gray-500">Loading...</p>
        </div>
      }
    >
      <ExplanationSheet />
    </Suspense>
  );
}
