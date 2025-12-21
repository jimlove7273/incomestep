import React from 'react';
import { Tooltip } from './Tooltip';

type InputFieldProps = {
  label: string;
  id: string;
  type?: string;
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  min?: string;
  max?: string;
  step?: string;
  required?: boolean;
  tooltip?: string;
};

export const InputField: React.FC<InputFieldProps> = ({
  label,
  id,
  type = 'text',
  value,
  onChange,
  placeholder,
  min,
  max,
  step,
  required = false,
  tooltip,
}) => {
  return (
    <div className="mb-4">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-gray-700 mb-1"
      >
        {label}
        {required && <span className="text-red-500">*</span>}
        {tooltip && (
          <Tooltip content={tooltip}>
            <span className="ml-2 text-gray-500 text-xs cursor-help">ⓘ</span>
          </Tooltip>
        )}
      </label>
      <input
        type={type}
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        min={min}
        max={max}
        step={step}
        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white"
      />
    </div>
  );
};
