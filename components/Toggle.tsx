import React from 'react';
import { Tooltip } from './Tooltip';

type ToggleProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  tooltip?: string;
};

export const Toggle: React.FC<ToggleProps> = ({
  label,
  checked,
  onChange,
  tooltip,
}) => {
  return (
    <div className="flex items-start justify-between py-1">
      <div className="flex items-start">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        {tooltip && (
          <Tooltip content={tooltip}>
            <span className="ml-2 mt-0.5 text-gray-500 text-xs cursor-help">
              ⓘ
            </span>
          </Tooltip>
        )}
      </div>
      <label className="relative inline-flex items-center cursor-pointer ml-4 flex-shrink-0">
        <input
          type="checkbox"
          className="sr-only peer"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
        />
        <div className="w-11 h-5 bg-gray-300 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-500 dark:peer-focus:ring-blue-800 rounded-full peer peer-checked:after:translate-x-6 peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:bg-gray-700 peer-checked:bg-blue-600"></div>
      </label>
    </div>
  );
};
