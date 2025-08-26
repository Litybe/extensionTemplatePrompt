import React, { useState } from 'react';
import './Textarea.css';

export interface TextareaProps {
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  label?: string;
  error?: string;
  helpText?: string;
  id?: string;
  name?: string;
  rows?: number;
  cols?: number;
  minLength?: number;
  maxLength?: number;
  resize?: 'none' | 'both' | 'horizontal' | 'vertical';
}

export const Textarea: React.FC<TextareaProps> = ({
  placeholder,
  value,
  defaultValue,
  onChange,
  onBlur,
  onFocus,
  required = false,
  disabled = false,
  className = '',
  label,
  error,
  helpText,
  id,
  name,
  rows = 4,
  cols,
  minLength,
  maxLength,
  resize = 'vertical'
}) => {
  const [focused, setFocused] = useState(false);
  
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange?.(e.target.value);
  };

  const handleFocus = () => {
    setFocused(true);
    onFocus?.();
  };

  const handleBlur = () => {
    setFocused(false);
    onBlur?.();
  };

  const textareaClass = [
    'textarea',
    focused ? 'textarea--focused' : '',
    error ? 'textarea--error' : '',
    disabled ? 'textarea--disabled' : '',
    className
  ].filter(Boolean).join(' ');

  const textareaStyle = {
    resize: resize
  };

  return (
    <div className="textarea-group">
      {label && (
        <label className="textarea-label" htmlFor={id}>
          {label}
          {required && <span className="textarea-required">*</span>}
        </label>
      )}
      <textarea
        id={id}
        name={name}
        className={textareaClass}
        style={textareaStyle}
        placeholder={placeholder}
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        required={required}
        disabled={disabled}
        rows={rows}
        cols={cols}
        minLength={minLength}
        maxLength={maxLength}
      />
      {error && <div className="textarea-error">{error}</div>}
      {helpText && !error && <div className="textarea-help">{helpText}</div>}
    </div>
  );
};
