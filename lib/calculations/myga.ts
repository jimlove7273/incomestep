// Calculation functions for MYGA (Multi-Year Guaranteed Annuity)

import {
  MygaInputs,
  AnnuityYearlyProjection,
  AnnuitySummary,
} from '../../types/annuity';

/**
 * Calculate MYGA projections
 * @param inputs - MYGA inputs
 * @returns Yearly projections and summary
 */
export function calculateMyga(inputs: MygaInputs): {
  projections: AnnuityYearlyProjection[];
  summary: AnnuitySummary;
} {
  const { initialInvestment, guaranteedRate, guaranteePeriod } = inputs;

  const projections: AnnuityYearlyProjection[] = [];
  let accountValue = initialInvestment;

  // Calculate year-by-year projections with locked rate
  for (let year = 1; year <= guaranteePeriod; year++) {
    const interestEarned = accountValue * (guaranteedRate / 100);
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
    ((finalAccountValue / initialInvestment) ** (1 / guaranteePeriod) - 1) *
    100;

  const summary: AnnuitySummary = {
    finalAccountValue,
    effectiveAnnualYield,
  };

  return { projections, summary };
}
