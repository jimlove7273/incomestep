// Types for the Fixed Indexed Annuity Calculator

/**
 * User inputs for the FIA calculator
 */
export type FiaInputs = {
  initialDeposit: number;
  bonusPercentage: number;
  participationRate: number;
  annualCap: number;
  indexReturns: number[]; // Index return for each year
  yearsBeforeIncomeStarts: number;
  incomeModel: IncomeModel;
  stepUpRate: number;
  payoutRate: number;
  projectionLength: number;
  // New: Increasing Income Rider (COLA-style)
  increasingIncomeRider: boolean;
  increasingIncomeRate: number;
  // New: Market-Linked Income Reset (Option C - Conservative Version)
  marketLinkedIncomeReset: boolean;
  // New: Post-Income Roll-Up (Option B)
  postIncomeRollUp: boolean;
  postIncomeRollUpRate: number;
  postIncomeRollUpType: 'fixed' | 'index-linked';
  // New: Aggressive Market-Linked Income Reset (Option C - Advanced)
  aggressiveMarketLinkedReset: boolean;
  aggressiveResetFactor: number;
};

/**
 * Income model options
 */
export type IncomeModel = 'flat' | 'step-up' | 'step-up-with-reset';

/**
 * Calculation details for explanations
 */
export type CalculationDetails = {
  indexReturnApplied: number;
  participationRateApplied: number;
  capApplied: number;
  finalCreditedReturn: number;
  accountValueUpdate: number;
  incomeBaseUpdate: number;
  incomeStartStatus: string;
  // New fields for advanced options
  postIncomeRollUpApplied?: boolean;
  aggressiveResetApplied?: boolean;
  incomeBaseGrowthReason?: string;
};

/**
 * Calculation results for each year
 */
export type YearlyProjection = {
  year: number;
  indexReturn: number;
  creditedReturn: number;
  accountValue: number;
  incomeBase: number;
  monthlyIncome: number;
  annualIncome: number;
  incomeStarted: boolean;
  incomeResetApplied: boolean;
  incomeIncreaseMethod: string;
  calculationDetails: CalculationDetails;
};

/**
 * Summary results
 */
export type FiaSummary = {
  incomeStartYear: number;
  monthlyIncome: number;
  annualIncome: number;
  incomeType: string;
  hasIncreasingIncome?: boolean; // Add this to indicate if income increases over time
};
