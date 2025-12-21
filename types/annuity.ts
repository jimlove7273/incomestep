// Shared types for all annuity calculators

/**
 * Base inputs shared across all annuity types
 */
export type BaseAnnuityInputs = {
  initialInvestment: number;
};

/**
 * Fixed Annuity inputs
 */
export type FixedAnnuityInputs = BaseAnnuityInputs & {
  annualInterestRate: number;
  termLength: number;
};

/**
 * MYGA inputs
 */
export type MygaInputs = BaseAnnuityInputs & {
  guaranteedRate: number;
  guaranteePeriod: number;
};

/**
 * DIA inputs
 */
export type DiaInputs = BaseAnnuityInputs & {
  currentAge: number;
  incomeStartAge: number;
  payoutOption: 'life-only' | 'period-certain' | 'cash-refund';
  colaRider: boolean;
  colaRate: number;
};

/**
 * Calculation results for each year
 */
export type AnnuityYearlyProjection = {
  year: number;
  accountValue: number;
  interestEarned?: number; // For Fixed/MYGA
  monthlyIncome?: number; // For DIA
  annualIncome?: number; // For DIA
};

/**
 * Summary results
 */
export type AnnuitySummary = {
  finalAccountValue?: number;
  effectiveAnnualYield?: number;
  startingMonthlyIncome?: number;
  startingAnnualIncome?: number;
  deferralYears?: number;
};

/**
 * Product recommendation scores
 */
export type ProductScores = {
  fia: number;
  fixed: number;
  myga: number;
  dia: number;
};
