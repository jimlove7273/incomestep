import { YearlyProjection } from '../types/fia';

/**
 * Export projection data to CSV format
 * @param projections - Array of yearly projections
 * @param filename - Name of the file to export
 */
export function exportToCSV(
  projections: YearlyProjection[],
  filename: string,
): void {
  // Create CSV content
  let csvContent =
    'Year,Index Return (%),Credited Return (%),Account Value,Income Base,Monthly Income,Annual Income,Income Started,Income Increase Method,Income Reset Applied\n';

  projections.forEach((projection) => {
    const row = [
      projection.year,
      projection.indexReturn.toFixed(2),
      projection.creditedReturn.toFixed(2),
      projection.accountValue.toFixed(2),
      projection.incomeBase.toFixed(2),
      projection.monthlyIncome.toFixed(2),
      projection.annualIncome.toFixed(2),
      projection.incomeStarted ? 'Yes' : 'No',
      projection.incomeStarted ? projection.incomeIncreaseMethod : 'N/A',
      projection.incomeStarted
        ? projection.incomeResetApplied
          ? 'Yes'
          : 'No'
        : 'N/A',
    ].join(',');

    csvContent += row + '\n';
  });

  // Create download link
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}.csv`);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Export projection data to Excel format (CSV compatible)
 * @param projections - Array of yearly projections
 * @param filename - Name of the file to export
 */
export function exportToExcel(
  projections: YearlyProjection[],
  filename: string,
): void {
  // Excel-compatible CSV export
  exportToCSV(projections, `${filename}_excel`);
}

/**
 * Generate print-friendly HTML content
 * @param projections - Array of yearly projections
 * @returns HTML string for printing
 */
export function generatePrintContent(
  projections: YearlyProjection[],
  title: string,
): string {
  let html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${title}</title>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        h1 { text-align: center; color: #333; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 8px; text-align: right; }
        th { background-color: #f2f2f2; }
        .text-left { text-align: left; }
        .text-center { text-align: center; }
        @media print {
          body { margin: 0; }
          h1 { margin-top: 0; }
        }
      </style>
    </head>
    <body>
      <h1>${title}</h1>
      <div style="margin-bottom: 20px; font-size: 14px;">
        <p><strong>Disclaimer:</strong> This calculator is for educational purposes only and does not represent an actual annuity contract.</p>
      </div>
      <table>
        <thead>
          <tr>
            <th>Year</th>
            <th>Index Return (%)</th>
            <th>Credited Return (%)</th>
            <th>Account Value</th>
            <th>Income Base</th>
            <th>Monthly Income</th>
            <th>Annual Income</th>
            <th>Income Started</th>
            <th>Income Increase Method</th>
            <th>Income Reset Applied</th>
          </tr>
        </thead>
        <tbody>
  `;

  projections.forEach((projection) => {
    html += `
      <tr>
        <td>${projection.year}</td>
        <td>${projection.indexReturn.toFixed(2)}</td>
        <td>${projection.creditedReturn.toFixed(2)}</td>
        <td>$${projection.accountValue.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}</td>
        <td>$${projection.incomeBase.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}</td>
        <td>$${projection.monthlyIncome.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}</td>
        <td>$${projection.annualIncome.toLocaleString(undefined, {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}</td>
        <td>${projection.incomeStarted ? 'Yes' : 'No'}</td>
        <td>${
          projection.incomeStarted ? projection.incomeIncreaseMethod : 'N/A'
        }</td>
        <td>${
          projection.incomeStarted
            ? projection.incomeResetApplied
              ? 'Yes'
              : 'No'
            : 'N/A'
        }</td>
      </tr>
    `;
  });

  html += `
        </tbody>
      </table>
      <div style="margin-top: 20px; font-size: 12px;">
        <p><strong>Disclaimer:</strong> This calculator is for educational purposes only and does not represent an actual annuity contract.</p>
      </div>
    </body>
    </html>
  `;

  return html;
}
