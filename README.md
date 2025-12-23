# IncomeStep FIA Calculator

An explainable Fixed Indexed Annuity (FIA) calculator with advanced income modeling for retirement planning.

## Project Overview

IncomeStep is a production-ready Next.js application that helps users calculate and understand Fixed Indexed Annuity projections. It provides clear explanations of how every number is derived, making complex financial concepts accessible to everyone.

## What Is a Fixed Indexed Annuity? (Plain English)

A Fixed Indexed Annuity (FIA) is like a hybrid between a savings account and an investment. You give an insurance company a sum of money, and in return, they promise to:

1. Protect your principal from market losses
2. Provide growth potential based on market index performance
3. Guarantee lifetime income payments when you retire

Think of it as a safety net for your retirement that still offers some growth potential.

## Key Concepts

### Account Value vs Income Base

- **Account Value**: The actual cash value of your annuity that earns interest. This is the money that grows with index performance.
- **Income Base**: A separate value used solely to calculate your guaranteed income payments. This is not withdrawable and can grow differently than your account value.

Understanding this distinction is crucial to understanding how FIAs work.

## What This Calculator Does

This calculator helps you understand:

- How your annuity account value grows over time
- How your income base (used for calculating payments) is determined
- What your guaranteed monthly income will be
- How different scenarios affect your outcomes

Unlike traditional calculators that just show numbers, IncomeStep explains _why_ each number is what it is.

## Newest Features

### Printable Explanation Sheet

The application now includes a Printable Explanation Sheet feature that provides:

- Plain English breakdown of your annuity projections
- Clear explanations of how each number was calculated
- Plan-specific language tailored to your annuity type
- Printable, 1-2 page documents for record keeping
- Educational content without financial jargon

To access the explanation sheet, click the "Print Explanation" button next to the standard print and export controls.

### Advanced Income Increase Options

#### Option B — Post-Income Income Base Roll-Up

- Rare feature that allows income base to continue growing after income starts
- Can be fixed % (1-3%) or index-linked
- Income recalculated annually
- Income never decreases

#### Option C — Aggressive Market-Linked Income Reset

- Illustrative feature that compares account value to income base
- Income base resets upward if account value exceeds it
- Income recalculated annually
- Income never decreases

### Income Increase Method Comparison

| Feature       | COLA Rider | Post-Income Roll-Up | Aggressive Reset |
| ------------- | ---------- | ------------------- | ---------------- |
| Type          | Guaranteed | Rare/Optional       | Illustrative     |
| Growth Source | Fixed Rate | Fixed or Index      | Account Value    |
| Frequency     | Annual     | Annual              | Annual           |
| Risk          | Low        | Medium              | High             |

### Mutual Exclusivity

Only one income increase option can be enabled at a time to avoid conflicting calculations.

### Market-Linked Income Reset

- Advanced toggleable feature that allows income to potentially increase after payments begin
- Based on market performance (not guaranteed)
- Income can never decrease - only maintains or increases
- Shows warning about risks and uncertainties

### Improved Toggle Components

- Modern, blue-themed toggle switches for all boolean options
- Smoother animations and better visual feedback
- Enhanced accessibility with proper labeling

## Explanation of Each Input

| Input                      | Description                                                    |
| -------------------------- | -------------------------------------------------------------- |
| Initial Deposit            | The amount you initially invest in the annuity                 |
| Bonus Percentage           | Additional percentage added to your initial deposit as a bonus |
| Participation Rate         | Percentage of index gain that is credited to your account      |
| Annual Cap                 | Maximum credited return percentage per year                    |
| Index Annual Returns       | Expected return of the index each year (editable or preset)    |
| Years Before Income Starts | Accumulation period before income payments begin               |
| Income Model               | Flat, Step-Up, or Step-Up with Market-Linked Reset             |
| Step-Up Rate               | Annual percentage increase to income base (Step-Up model only) |
| Payout Rate                | Percentage of income base used to calculate annual payments    |
| Projection Length          | Total number of years to project                               |

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Custom-built React components
- **Architecture**: Functional components with separated business logic

## Folder Structure

```
/app              # Next.js app router pages
/components        # Reusable UI components
/lib              # Business logic and utilities
/types            # TypeScript type definitions
```

### Component Details

- `InputField.tsx`: Standard input field with labels and tooltips
- `SelectField.tsx`: Dropdown selection component
- `Toggle.tsx`: On/off toggle switch
- `SummaryCard.tsx`: Information cards for key metrics
- `ProjectionTable.tsx`: Main results table with expandable explanations
- `ExplanationPanel.tsx`: Dynamic educational content panel
- `Tooltip.tsx`: Hover tooltip component
- `ExportControls.tsx`: Print and export functionality

### Logic Files

- `fiaCalculator.ts`: Core calculation engine
- `explainers.ts`: Plain English explanations
- `exporters.ts`: Print and export utilities
- `formatters.ts`: Data formatting functions

## How to Run Locally

1. Clone the repository:

   ```bash
   git clone <repository-url>
   ```

2. Install dependencies:

   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. Run the development server:

   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Disclaimer

This calculator is for educational purposes only. It does not constitute financial advice. Actual annuity products vary by insurer and state regulations. Please consult with a qualified financial professional before making any financial decisions.

## Future Enhancements
