import React from 'react';
import './CheckboxGroup.css';

export interface CheckboxGroupProps {
  name: string;
  options: string[];
  value: string[];
  onChange: (values: string[]) => void;
  label?: string;
  required?: boolean;
  error?: string;
  helpText?: string;
  className?: string;
}

export const CheckboxGroup: React.FC<CheckboxGroupProps> = ({
  name,
  options,
  value,
  onChange,
  label,
  required = false,
  error,
  helpText,
  className = ''
}) => {
  const handleChange = (option: string, checked: boolean) => {
    if (checked) {
      onChange([...value, option]);
    } else {
      onChange(value.filter(v => v !== option));
    }
  };

  return (
    <div className={`checkbox-group ${className}`}>
      {label && (
        <div className="checkbox-group__label">
          {label}
          {required && <span className="checkbox-group__required">*</span>}
        </div>
      )}
      
      <div className="checkbox-group__options">
        {options.map((option, index) => (
          <label key={index} className="checkbox-group__option">
            <input
              type="checkbox"
              name={name}
              value={option}
              checked={value.includes(option)}
              onChange={(e) => handleChange(option, e.target.checked)}
              className="checkbox-group__input"
            />
            <span className="checkbox-group__text">{option}</span>
          </label>
        ))}
      </div>
      
      {error && <div className="checkbox-group__error">{error}</div>}
      {helpText && !error && <div className="checkbox-group__help">{helpText}</div>}
    </div>
  );
};
