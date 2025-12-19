import React from 'react';
import {
  exportToCSV,
  exportToExcel,
  generatePrintContent,
} from '../lib/exporters';
import { YearlyProjection } from '../types/fia';

type ExportControlsProps = {
  projections: YearlyProjection[];
  title: string;
};

export const ExportControls: React.FC<ExportControlsProps> = ({
  projections,
  title,
}) => {
  const handlePrint = () => {
    const printContent = generatePrintContent(projections, title);
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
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
        onClick={handleExportExcel}
        className="px-3 py-1.5 text-sm bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
      >
        Export to Excel
      </button>
    </div>
  );
};
