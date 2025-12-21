import { FiaInputs, YearlyProjection, FiaSummary } from '../types/fia';

/**
 * Calculate FIA projections based on user inputs
 * @param inputs - User inputs for the FIA calculator
 * @returns Array of yearly projections and summary results
 */
export function calculateFiaProjections(inputs: FiaInputs): {
  projections: YearlyProjection[];
  summary: FiaSummary;
} {
  const {
    initialDeposit,
    bonusPercentage,
    participationRate,
    annualCap,
    indexReturns,
    yearsBeforeIncomeStarts,
    incomeModel,
    stepUpRate,
    payoutRate,
    projectionLength,
    marketLinkedIncomeReset,
    postIncomeRollUp,
    postIncomeRollUpRate,
    postIncomeRollUpType,
    aggressiveMarketLinkedReset,
    aggressiveResetFactor,
    increasingIncomeRider,
    increasingIncomeRate,
  } = inputs;

  // Initialize variables
  let accountValue = initialDeposit;
  let incomeBase = initialDeposit * (1 + bonusPercentage / 100);
  let incomeStartBase = 0; // Income base when income payments begin
  let incomeStartDate = 0; // Year when income payments begin

  // Track income base for reset comparison (separate from regular incomeBase)
  let incomeBaseForReset = incomeBase;

  // Track current annual income for reset comparison
  let currentAnnualIncome = 0;

  // Track previous income base for post-income calculations
  let previousIncomeBase = incomeBase;

  const projections: YearlyProjection[] = [];

  // Calculate projections for each year
  for (let year = 1; year <= projectionLength; year++) {
    // Get index return for the year (or 0 if not provided)
    const indexReturn =
      year <= indexReturns.length ? indexReturns[year - 1] : 0;

    // Calculate credited return
    let creditedReturn = 0;
    if (indexReturn > 0) {
      // Apply participation rate
      const participatedReturn = indexReturn * (participationRate / 100);
      // Apply cap
      creditedReturn = Math.min(participatedReturn, annualCap / 100);
    }

    // Update account value
    const previousAccountValue = accountValue;
    accountValue = accountValue * (1 + creditedReturn);

    // Update income base based on income model (before income starts)
    if (incomeModel === 'step-up' && year <= yearsBeforeIncomeStarts) {
      incomeBase = incomeBase * (1 + stepUpRate / 100);
    }

    // Update income base for reset (continues tracking index performance even after income starts)
    if (incomeModel === 'step-up-with-reset') {
      // incomeBaseForReset tracks what the income base would be if it continued growing with account value
      // This represents the potential income base based on market performance
      const growthFactor = accountValue / previousAccountValue;
      incomeBaseForReset = incomeBaseForReset * growthFactor;
    }

    // Check if income has started
    const incomeStarted = year > yearsBeforeIncomeStarts;

    // Set income start base when income begins (for Flat model)
    if (incomeStarted && incomeStartBase === 0) {
      incomeStartBase = incomeBase;
      incomeStartDate = year;

      // Initialize current annual income when income starts
      currentAnnualIncome = incomeStartBase * (payoutRate / 100);

      // Set previous income base for post-income calculations
      previousIncomeBase = incomeBase;
    }

    // Calculate income if started
    let annualIncome = currentAnnualIncome;
    let monthlyIncome = currentAnnualIncome / 12;
    let incomeResetApplied = false;
    let incomeIncreaseMethod = 'None';

    if (incomeStarted) {
      // Apply Post-Income Roll-Up (Option B) if enabled
      if (postIncomeRollUp) {
        // Apply roll-up to income base
        if (postIncomeRollUpType === 'fixed') {
          // Fixed percentage roll-up
          const previousIncomeBaseForRollup = incomeBase;
          incomeBase = incomeBase * (1 + postIncomeRollUpRate / 100);

          // Recalculate income based on new income base
          const newAnnualIncome = incomeBase * (payoutRate / 100);
          currentAnnualIncome = newAnnualIncome;
          annualIncome = currentAnnualIncome;
          monthlyIncome = annualIncome / 12;
          incomeResetApplied = true;
          incomeIncreaseMethod = 'Fixed Roll-Up';
        } else {
          // Index-linked roll-up using participation rate and cap
          // Apply participation rate to index return
          const participatedReturn = indexReturn * (participationRate / 100);
          // Apply cap
          const cappedReturn = Math.min(participatedReturn, annualCap / 100);
          // Apply to income base
          const previousIncomeBaseForRollup = incomeBase;
          incomeBase = incomeBase * (1 + cappedReturn);

          // Recalculate income based on new income base
          const newAnnualIncome = incomeBase * (payoutRate / 100);
          currentAnnualIncome = newAnnualIncome;
          annualIncome = currentAnnualIncome;
          monthlyIncome = annualIncome / 12;
          incomeResetApplied = true;
          incomeIncreaseMethod = 'Index-Linked Roll-Up';
        }
      }
      // Apply Aggressive Market-Linked Income Reset (Option C) if enabled
      else if (aggressiveMarketLinkedReset) {
        // Calculate threshold for reset
        const resetThreshold = incomeBase * (aggressiveResetFactor / 100);

        // If account value exceeds threshold, reset income base
        if (accountValue > resetThreshold) {
          const previousIncomeBaseForReset = incomeBase;
          incomeBase = accountValue;
          const newAnnualIncome = incomeBase * (payoutRate / 100);
          currentAnnualIncome = newAnnualIncome;
          annualIncome = currentAnnualIncome;
          monthlyIncome = annualIncome / 12;
          incomeResetApplied = true;
          incomeIncreaseMethod = 'Aggressive Reset';
        } else {
          incomeIncreaseMethod = 'No Reset';
        }
      }
      // Apply Conservative Market-Linked Income Reset if enabled
      else if (
        marketLinkedIncomeReset &&
        incomeModel === 'step-up-with-reset'
      ) {
        // Calculate hypothetical new income based on current income base for reset
        const hypotheticalAnnualIncome =
          incomeBaseForReset * (payoutRate / 100);

        // If hypothetical income is higher, use it (income can never decrease)
        if (hypotheticalAnnualIncome > currentAnnualIncome) {
          const previousIncomeBaseForReset = incomeBase;
          currentAnnualIncome = hypotheticalAnnualIncome;
          annualIncome = currentAnnualIncome;
          monthlyIncome = annualIncome / 12;
          incomeResetApplied = true;
          incomeIncreaseMethod = 'Conservative Reset';
        } else {
          incomeIncreaseMethod = 'No Reset';
        }
      }
      // Apply increasing income rider if enabled (cannot stack with new options)
      else if (increasingIncomeRider) {
        // Calculate years since income started
        const yearsSinceStart = year - incomeStartDate;
        // Apply compound growth: Current Annual Income × (1 + rate)^years
        annualIncome =
          currentAnnualIncome *
          Math.pow(1 + increasingIncomeRate / 100, yearsSinceStart);
        monthlyIncome = annualIncome / 12;
        incomeIncreaseMethod = 'COLA Rider';
      } else {
        incomeIncreaseMethod = 'None';
      }
    }

    // Create calculation details
    const calculationDetails = {
      indexReturnApplied: indexReturn,
      participationRateApplied: participationRate,
      capApplied: annualCap,
      finalCreditedReturn: creditedReturn * 100, // Convert to percentage
      accountValueUpdate: accountValue,
      incomeBaseUpdate: incomeBase,
      incomeStartStatus: incomeStarted
        ? `Income payments have started. ${
            increasingIncomeRider
              ? `Income increases annually by ${increasingIncomeRate}% (Increasing Income Rider).`
              : 'Income remains level (no rider applied).'
          } ${
            marketLinkedIncomeReset && incomeModel === 'step-up-with-reset'
              ? 'Market-Linked Income Reset may increase income based on current income base.'
              : 'Step-Up only affects the income base during accumulation, not the actual payments.'
          }`
        : 'Accumulation phase',
    };

    // Add projection for this year
    projections.push({
      year,
      indexReturn: indexReturn * 100, // Convert to percentage
      creditedReturn: creditedReturn * 100, // Convert to percentage
      accountValue,
      incomeBase,
      monthlyIncome,
      annualIncome,
      incomeStarted,
      incomeResetApplied,
      incomeIncreaseMethod,
      calculationDetails,
    });
  }

  // Calculate summary
  const incomeStartYear = yearsBeforeIncomeStarts + 1;
  const firstIncomeYear = projections.find((p) => p.incomeStarted);

  // For summary, we show the first year's income values
  const monthlyIncome = firstIncomeYear ? firstIncomeYear.monthlyIncome : 0;
  const annualIncome = firstIncomeYear ? firstIncomeYear.annualIncome : 0;

  // Check if income increases over time
  const hasIncreasingIncome =
    inputs.increasingIncomeRider ||
    inputs.postIncomeRollUp ||
    inputs.aggressiveMarketLinkedReset ||
    // Market-Linked Income Reset only increases income when used with Step-Up + Market-Linked Income Reset model
    (inputs.marketLinkedIncomeReset && incomeModel === 'step-up-with-reset');

  const incomeType =
    incomeModel === 'flat'
      ? 'Flat Income'
      : incomeModel === 'step-up'
      ? 'Step-Up Income'
      : 'Step-Up + Market-Linked Income Reset';

  const summary: FiaSummary = {
    incomeStartYear,
    monthlyIncome,
    annualIncome,
    incomeType,
    hasIncreasingIncome,
  };

  return { projections, summary };
}

/**
 * Get preset index returns based on scenario
 * @param scenario - Preset scenario
 * @param years - Number of years
 * @returns Array of index returns for each year
 */
export function getPresetIndexReturns(
  scenario: 'conservative' | 'moderate' | 'optimistic',
  years: number,
): number[] {
  const returns: number[] = [];

  // Use a deterministic seed based on scenario and year for consistent values
  const seedMap = {
    conservative: 0.035, // Midpoint of 2-5%
    moderate: 0.06, // Midpoint of 4-8%
    optimistic: 0.09, // Midpoint of 6-12%
  };

  const baseReturn = seedMap[scenario];
  const variance =
    scenario === 'conservative' ? 0.015 : scenario === 'moderate' ? 0.02 : 0.03;

  for (let i = 0; i < years; i++) {
    // Deterministic pseudo-random value based on year
    const pseudoRandom = Math.sin(i * 1000) * 0.5 + 0.5;
    const returnValue = baseReturn + (pseudoRandom - 0.5) * variance * 2;

    // Ensure return is within bounds
    const minReturn =
      scenario === 'conservative'
        ? 0.02
        : scenario === 'moderate'
        ? 0.04
        : 0.06;
    const maxReturn =
      scenario === 'conservative'
        ? 0.05
        : scenario === 'moderate'
        ? 0.08
        : 0.12;

    returns.push(Math.max(minReturn, Math.min(maxReturn, returnValue)));
  }

  return returns;
}
