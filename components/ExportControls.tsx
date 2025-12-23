import React from 'react';
import {
  exportToCSV,
  exportToExcel,
  generatePrintContent,
} from '../lib/exporters';
import { YearlyProjection } from '../types/fia';
import { FixedAnnuityInputs, MygaInputs, DiaInputs } from '../types/annuity';
import { FiaInputs } from '../types/fia';

type ExportControlsProps = {
  projections: YearlyProjection[];
  title: string;
  calculatorType?: 'fixed' | 'myga' | 'dia' | 'fia'; // Added for explanation sheet
  inputs?: FixedAnnuityInputs | MygaInputs | DiaInputs | FiaInputs; // Added for explanation sheet
};

export const ExportControls: React.FC<ExportControlsProps> = ({
  projections,
  title,
  calculatorType,
  inputs,
}) => {
  const handlePrint = () => {
    const printContent = generatePrintContent(projections, title);

    // Create a hidden iframe for printing
    const iframe = document.createElement('iframe');
    iframe.style.position = 'absolute';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = 'none';

    document.body.appendChild(iframe);

    const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
    if (iframeDoc) {
      iframeDoc.open();
      iframeDoc.write(printContent);
      iframeDoc.close();

      let hasPrinted = false;

      // Function to handle printing
      const doPrint = () => {
        if (!hasPrinted) {
          hasPrinted = true;
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();

          // Clean up after printing
          setTimeout(() => {
            document.body.removeChild(iframe);
          }, 1000);
        }
      };

      // Wait for content to load then print
      iframe.onload = () => {
        doPrint();
      };

      // Fallback in case onload doesn't fire
      setTimeout(() => {
        doPrint();
      }, 500);
    } else {
      // Fallback: open in new window if iframe fails
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.print();
      }
    }
  };

  const handleExportCSV = () => {
    const date = new Date().toISOString().split('T')[0];
    exportToCSV(projections, `${title}_${date}`);
  };

  const handleExportExcel = () => {
    const date = new Date().toISOString().split('T')[0];
    exportToExcel(projections, `${title}_${date}`);
  };

  const handleExplanationSheet = () => {
    if (calculatorType && inputs) {
      const encodedInputs = encodeURIComponent(JSON.stringify(inputs));
      const explanationUrl = `/explanations?type=${calculatorType}&inputs=${encodedInputs}`;
      window.open(explanationUrl, '_blank');
    } else {
      alert(
        'Unable to generate explanation sheet. Calculator type and inputs are required.',
      );
    }
  };

  return (
    <div className="flex flex-wrap gap-2 mb-6">
      <button
        onClick={handlePrint}
        className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
      >
        Print
      </button>
      <button
        onClick={handleExportCSV}
        className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
      >
        Export to CSV
      </button>
      <button
        onClick={handleExplanationSheet}
        className="px-3 py-1.5 text-sm bg-amber-600 text-white rounded-md hover:bg-amber-700 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
      >
        Print Explanation
      </button>
    </div>
  );
};
