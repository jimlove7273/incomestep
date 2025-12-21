// Calculation functions for DIA (Deferred Income Annuity)

import {
  DiaInputs,
  AnnuityYearlyProjection,
  AnnuitySummary,
} from '../../types/annuity';

// Simplified income factor table (hardcoded for educational purposes)
const INCOME_FACTORS: Record<number, number> = {
  55: 0.0045,
  60: 0.0052,
  65: 0.006,
  70: 0.0072,
  75: 0.0088,
};

/**
 * Calculate DIA projections
 * @param inputs - DIA inputs
 * @returns Yearly projections and summary
 */
export function calculateDia(inputs: DiaInputs): {
  projections: AnnuityYearlyProjection[];
  summary: AnnuitySummary;
} {
  const {
    initialInvestment,
    currentAge,
    incomeStartAge,
    payoutOption,
    colaRider,
    colaRate,
  } = inputs;

  // Calculate deferral years
  const deferralYears = incomeStartAge - currentAge;

  // Get income factor based on income start age
  const incomeFactor = INCOME_FACTORS[incomeStartAge] || 0.006; // Default to 65 age factor

  // Calculate base monthly income
  let baseMonthlyIncome = initialInvestment * incomeFactor;

  // Apply payout option adjustments
  switch (payoutOption) {
    case 'period-certain':
      // Period certain reduces monthly payout (simplified)
      baseMonthlyIncome *= 0.85;
      break;
    case 'cash-refund':
      // Cash refund reduces monthly payout (simplified)
      baseMonthlyIncome *= 0.9;
      break;
    // 'life-only' provides highest payout
    default:
      break;
  }

  // Apply COLA rider adjustment
  if (colaRider) {
    // COLA reduces starting income but provides annual increases
    baseMonthlyIncome *= 1 - (colaRate / 100) * 0.3; // Simplified reduction
  }

  // Calculate annual income
  const baseAnnualIncome = baseMonthlyIncome * 12;

  // For DIA, we show income starting at deferral period end
  const projections: AnnuityYearlyProjection[] = [];

  // Show account value during deferral period
  for (let year = 1; year <= deferralYears; year++) {
    projections.push({
      year,
      accountValue: initialInvestment, // Account value remains constant during deferral
    });
  }

  // Show income after deferral period (simplified - showing 20 years of payments)
  const paymentYears = 20;
  let monthlyIncome = baseMonthlyIncome;
  let annualIncome = baseAnnualIncome;

  for (
    let year = deferralYears + 1;
    year <= deferralYears + paymentYears;
    year++
  ) {
    projections.push({
      year,
      accountValue: initialInvestment, // Simplified - account value remains for illustration
      monthlyIncome: colaRider ? monthlyIncome : baseMonthlyIncome,
      annualIncome: colaRider ? annualIncome : baseAnnualIncome,
    });

    // Apply COLA increase if applicable
    if (colaRider) {
      monthlyIncome *= 1 + colaRate / 100;
      annualIncome *= 1 + colaRate / 100;
    }
  }

  // Calculate summary
  const summary: AnnuitySummary = {
    startingMonthlyIncome: baseMonthlyIncome,
    startingAnnualIncome: baseAnnualIncome,
    deferralYears,
  };

  return { projections, summary };
}
