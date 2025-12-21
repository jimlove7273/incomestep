// Calculation functions for Fixed Annuity

import {
  FixedAnnuityInputs,
  AnnuityYearlyProjection,
  AnnuitySummary,
} from '../../types/annuity';

/**
 * Calculate Fixed Annuity projections
 * @param inputs - Fixed annuity inputs
 * @returns Yearly projections and summary
 */
export function calculateFixedAnnuity(inputs: FixedAnnuityInputs): {
  projections: AnnuityYearlyProjection[];
  summary: AnnuitySummary;
} {
  const { initialInvestment, annualInterestRate, termLength } = inputs;

  const projections: AnnuityYearlyProjection[] = [];
  let accountValue = initialInvestment;

  // Calculate year-by-year projections
  for (let year = 1; year <= termLength; year++) {
    const interestEarned = accountValue * (annualInterestRate / 100);
    accountValue += interestEarned;

    projections.push({
      year,
      accountValue,
      interestEarned,
    });
  }

  // Calculate summary
  const finalAccountValue = accountValue;
  const effectiveAnnualYield =
    ((finalAccountValue / initialInvestment) ** (1 / termLength) - 1) * 100;

  const summary: AnnuitySummary = {
    finalAccountValue,
    effectiveAnnualYield,
  };

  return { projections, summary };
}
