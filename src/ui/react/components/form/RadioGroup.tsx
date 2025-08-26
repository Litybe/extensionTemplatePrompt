import React from 'react';
import './RadioGroup.css';

export interface RadioGroupProps {
  name: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
  error?: string;
  helpText?: string;
  className?: string;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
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
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className={`radio-group ${className}`}>
      {label && (
        <div className="radio-group__label">
          {label}
          {required && <span className="radio-group__required">*</span>}
        </div>
      )}
      
      <div className="radio-group__options">
        {options.map((option, index) => (
          <label key={index} className="radio-group__option">
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={handleChange}
              className="radio-group__input"
              required={required}
            />
            <span className="radio-group__text">{option}</span>
          </label>
        ))}
      </div>
      
      {error && <div className="radio-group__error">{error}</div>}
      {helpText && !error && <div className="radio-group__help">{helpText}</div>}
    </div>
  );
};
