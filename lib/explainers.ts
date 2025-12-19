import { FiaInputs, YearlyProjection } from '../types/fia';

/**
 * Provides explanations for FIA concepts
 */
export const fiaExplainers = {
  /**
   * Explain what a Fixed Indexed Annuity is
   */
  whatIsFia: () =>
    "A Fixed Indexed Annuity (FIA) is a contract between you and an insurance company. You pay a premium, and in return, the insurer promises to make periodic payments to you, beginning either immediately or at some future date. The value of your annuity can increase based on the performance of a market index, but it's protected from market downturns.",

  /**
   * Explain the difference between income models
   */
  incomeModels: () =>
    'Flat Income (Guaranteed): Your guaranteed income amount stays the same throughout your lifetime, based on your income base when payments begin. Step-Up Income (Pre-Income Only): Your guaranteed income base increases each year during the accumulation phase, but your actual income payments remain level once they begin. Step-Up + Market-Linked Income Reset (Advanced): Your guaranteed income base increases each year during the accumulation phase, and after income begins, your income may increase annually based on market performance (not guaranteed).',

  /**
   * Explain how credited return is calculated
   */
  creditedReturn: (
    indexReturn: number,
    participationRate: number,
    cap: number,
  ) => {
    const participated = indexReturn * (participationRate / 100);
    const credited = Math.min(participated, cap / 100);
    return `The index returned ${indexReturn}%. With a ${participationRate}% participation rate, ${participated.toFixed(
      2,
    )}% would be applied. However, your plan has a ${cap}% annual cap, so your credited return is ${credited.toFixed(
      2,
    )}%.`;
  },

  /**
   * Explain the difference between account value and income base
   */
  accountValueVsIncomeBase: () =>
    'Account Value: The actual cash value of your annuity that earns interest. Income Base: A separate value used solely to calculate your guaranteed income payments. The income base is not withdrawable and can grow differently than your account value.',

  /**
   * Explain how income is calculated
   */
  incomeCalculation: (incomeBase: number, payoutRate: number) => {
    const annual = incomeBase * (payoutRate / 100);
    const monthly = annual / 12;
    return `Your income base is $${incomeBase.toLocaleString(undefined, {
      maximumFractionDigits: 0,
    })}. With a ${payoutRate}% payout rate, your annual income is calculated as: Income Base × Payout Rate = $${incomeBase.toLocaleString(
      undefined,
      { maximumFractionDigits: 0 },
    )} × ${payoutRate}% = $${annual.toLocaleString(undefined, {
      maximumFractionDigits: 0,
    })}. Your monthly income is $${annual.toLocaleString(undefined, {
      maximumFractionDigits: 0,
    })} ÷ 12 = $${monthly.toLocaleString(undefined, {
      maximumFractionDigits: 0,
    })} per month.`;
  },

  /**
   * Explain why income continues even if account value reaches zero
   */
  guaranteedIncome: () =>
    'Your guaranteed income payments continue for life, even if your account value goes to zero. This is the primary benefit of an annuity - protection against outliving your savings.',

  /**
   * Explain why index returns affect account value but not guaranteed income
   */
  indexReturnsVsIncome: () =>
    'Index returns affect your account value during the accumulation phase, which can increase your income base through features like Step-Up. However, your guaranteed income is calculated using a separate income base and payout rate, protecting it from market volatility. This separation ensures your income remains stable regardless of market performance, while still allowing potential growth through optional riders.',

  /**
   * Explain why income may stay flat even in strong markets
   */
  flatIncomeExplanation: () =>
    'Your income may stay flat even in strong markets because guaranteed income is designed to provide stability and predictability. While your account value can grow with index performance, your actual income payments are based on contractual terms that protect you from market downturns. Features like Market-Linked Income Reset can allow for income increases, but they are not guaranteed and depend on specific conditions.',

  /**
   * Explain Post-Income Roll-Up (Option B)
   */
  postIncomeRollUp: () =>
    'Post-Income Roll-Up (Option B): This rare feature allows your income base to continue growing after income payments begin. The income base grows either at a fixed percentage rate or based on index performance (using your participation rate and cap). As your income base grows, your monthly income is recalculated annually, potentially increasing your payments over time. This is not a guaranteed feature in most real FIA products.',

  /**
   * Explain Aggressive Market-Linked Income Reset (Option C)
   */
  aggressiveMarketLinkedReset: () =>
    'Aggressive Market-Linked Income Reset (Option C): This illustrative feature compares your account value to your income base each year after income begins. If your account value exceeds your income base (adjusted by a reset factor), your income base is reset upward to match your account value. Your monthly income is then recalculated based on this new, higher income base. This feature is not guaranteed and is not available in most real FIA products.',

  /**
   * Explain mutual exclusivity of income increase options
   */
  incomeOptionsExclusivity: () =>
    'Only one income increase option can be enabled at a time: COLA Rider, Post-Income Roll-Up, or Aggressive Market-Linked Reset. This is because these features all affect how your income is calculated, and combining them would create conflicting calculations.',
};

/**
 * Generate a detailed explanation for a specific year's calculation
 * @param projection - The yearly projection data
 * @param inputs - The original user inputs
 * @returns A detailed explanation of the calculation
 */
export function explainYearCalculation(
  projection: YearlyProjection,
  inputs: FiaInputs,
): string {
  const {
    year,
    indexReturn,
    creditedReturn,
    accountValue,
    incomeBase,
    monthlyIncome,
    incomeStarted,
    incomeIncreaseMethod,
    incomeResetApplied,
  } = projection;
  const {
    participationRate,
    annualCap,
    incomeModel,
    stepUpRate,
    postIncomeRollUp,
    postIncomeRollUpRate,
    postIncomeRollUpType,
    aggressiveMarketLinkedReset,
    aggressiveResetFactor,
    increasingIncomeRider,
    increasingIncomeRate,
  } = inputs;

  let explanation = `In year ${year}:\n\n`;

  // Explain index return and credited return calculation
  explanation += `• The index returned ${indexReturn.toFixed(2)}%\n`;
  explanation += `• With your ${participationRate}% participation rate, ${(
    (indexReturn / 100) *
    (participationRate / 100) *
    100
  ).toFixed(2)}% would be applied\n`;
  explanation += `• Your plan has a ${annualCap}% annual cap, so your credited return is ${creditedReturn.toFixed(
    2,
  )}%\n`;
  explanation += `• Your account value grew from $${(
    accountValue /
    (1 + creditedReturn / 100)
  ).toLocaleString(undefined, {
    maximumFractionDigits: 0,
  })} to $${accountValue.toLocaleString(undefined, {
    maximumFractionDigits: 0,
  })}\n\n`;

  // Explain income base update
  if (incomeModel === 'step-up' && !incomeStarted) {
    explanation += `• Because you chose the Step-Up model, your income base increased by ${stepUpRate}% to $${incomeBase.toLocaleString(
      undefined,
      { maximumFractionDigits: 0 },
    )}\n\n`;
  } else if (incomeStarted) {
    explanation += `• Your income base is $${incomeBase.toLocaleString(
      undefined,
      { maximumFractionDigits: 0 },
    )}\n\n`;
  } else {
    explanation += `• Your income base remained at $${incomeBase.toLocaleString(
      undefined,
      { maximumFractionDigits: 0 },
    )}\n\n`;
  }

  // Explain income status
  if (incomeStarted) {
    explanation += `• Income payments began in year ${
      inputs.yearsBeforeIncomeStarts + 1
    }\n`;
    explanation += `• Your monthly income is $${monthlyIncome.toLocaleString(
      undefined,
      { maximumFractionDigits: 0 },
    )}\n`;

    // Explain income increase method
    if (incomeIncreaseMethod === 'Fixed Roll-Up') {
      explanation += `• Post-Income Roll-Up (Fixed ${postIncomeRollUpRate}%): Your income base increased by ${postIncomeRollUpRate}% to $${incomeBase.toLocaleString(
        undefined,
        { maximumFractionDigits: 0 },
      )}\n`;
      explanation += `• Your monthly income was recalculated: $${incomeBase.toLocaleString(
        undefined,
        { maximumFractionDigits: 0 },
      )} × ${inputs.payoutRate}% ÷ 12 = $${monthlyIncome.toLocaleString(
        undefined,
        { maximumFractionDigits: 0 },
      )} per month\n`;
    } else if (incomeIncreaseMethod === 'Index-Linked Roll-Up') {
      explanation += `• Post-Income Roll-Up (Index-Linked): Your income base increased based on index performance to $${incomeBase.toLocaleString(
        undefined,
        { maximumFractionDigits: 0 },
      )}\n`;
      explanation += `• Your monthly income was recalculated: $${incomeBase.toLocaleString(
        undefined,
        { maximumFractionDigits: 0 },
      )} × ${inputs.payoutRate}% ÷ 12 = $${monthlyIncome.toLocaleString(
        undefined,
        { maximumFractionDigits: 0 },
      )} per month\n`;
    } else if (incomeIncreaseMethod === 'Aggressive Reset') {
      explanation += `• Aggressive Market-Linked Reset: Your account value ($${accountValue.toLocaleString(
        undefined,
        { maximumFractionDigits: 0 },
      )}) exceeded your income base, so your income base was reset upward\n`;
      explanation += `• Your monthly income was recalculated: $${incomeBase.toLocaleString(
        undefined,
        { maximumFractionDigits: 0 },
      )} × ${inputs.payoutRate}% ÷ 12 = $${monthlyIncome.toLocaleString(
        undefined,
        { maximumFractionDigits: 0 },
      )} per month\n`;
    } else if (incomeIncreaseMethod === 'Conservative Reset') {
      explanation += `• Conservative Market-Linked Reset: Market performance supported a higher income, so your income was reset upward\n`;
      explanation += `• Your monthly income was recalculated based on improved market conditions\n`;
    } else if (incomeIncreaseMethod === 'COLA Rider') {
      explanation += `• COLA Rider: Your income increases annually by ${increasingIncomeRate}% as chosen\n`;
      explanation += `• Your monthly income was adjusted for inflation protection\n`;
    } else if (incomeIncreaseMethod === 'None') {
      explanation += `• No income increase method applied: Your income remains at the previous level\n`;
    }

    // Explain income model effect
    if (inputs.incomeModel === 'step-up') {
      explanation += `• With the Step-Up model, your income base increased during accumulation, but your actual income payments remain level (unless you have an income increase rider enabled)\n`;
    } else if (inputs.incomeModel === 'step-up-with-reset') {
      explanation += `• With the Step-Up + Market-Linked Income Reset model, your income base increased during accumulation. After income began, ${
        incomeResetApplied
          ? 'your income was reset to a higher amount based on market performance'
          : 'no income reset was applied (market performance did not result in a higher income)'
      }\n`;
    } else {
      explanation += `• With the Flat model, your income remains constant throughout retirement\n`;
    }
  } else {
    explanation += `• Income payments will begin in year ${
      inputs.yearsBeforeIncomeStarts + 1
    }\n`;
  }

  return explanation;
}
