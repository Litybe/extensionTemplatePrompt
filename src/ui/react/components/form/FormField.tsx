import React from 'react';
import { TemplateField } from '../../types';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Textarea } from '../common/Textarea';
import { CheckboxGroup } from './CheckboxGroup';
import { RadioGroup } from './RadioGroup';
import './FormField.css';

export interface FormFieldProps {
  field: TemplateField;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  field,
  value,
  error,
  onChange,
  className = ''
}) => {
  const renderField = () => {
    switch (field.type) {
      case 'select':
        return (
          <Select
            id={field.key}
            name={field.key}
            options={(field.options || []).map(option => ({
              value: option,
              label: option
            }))}
            value={value}
            onChange={onChange}
            placeholder={field.placeholder || 'Sélectionnez...'}
            required={field.required}
            label={field.label}
            error={error}
            helpText={field.validationMessage}
          />
        );
      
      case 'multiline':
        return (
          <Textarea
            id={field.key}
            name={field.key}
            value={value}
            onChange={onChange}
            placeholder={field.placeholder}
            required={field.required}
            label={field.label}
            error={error}
            helpText={field.validationMessage}
            rows={4}
          />
        );
      
      case 'number':
        return (
          <Input
            id={field.key}
            name={field.key}
            type="number"
            value={value}
            onChange={onChange}
            placeholder={field.placeholder}
            required={field.required}
            min={field.min}
            max={field.max}
            step={field.step}
            label={field.label}
            error={error}
            helpText={field.validationMessage}
          />
        );
      
      case 'date':
        return (
          <Input
            id={field.key}
            name={field.key}
            type="date"
            value={value}
            onChange={onChange}
            required={field.required}
            label={field.label}
            error={error}
            helpText={field.validationMessage}
          />
        );
      
      case 'email':
        return (
          <Input
            id={field.key}
            name={field.key}
            type="email"
            value={value}
            onChange={onChange}
            placeholder={field.placeholder || 'exemple@email.com'}
            required={field.required}
            pattern={field.pattern}
            label={field.label}
            error={error}
            helpText={field.validationMessage}
            icon="📧"
          />
        );
      
      case 'url':
        return (
          <Input
            id={field.key}
            name={field.key}
            type="url"
            value={value}
            onChange={onChange}
            placeholder={field.placeholder || 'https://exemple.com'}
            required={field.required}
            pattern={field.pattern}
            label={field.label}
            error={error}
            helpText={field.validationMessage}
            icon="🔗"
          />
        );
      
      case 'checkbox':
        if (field.options && field.options.length > 0) {
          // Multiple checkboxes
          return (
            <CheckboxGroup
              name={field.key}
              options={field.options}
              value={value ? value.split(', ') : []}
              onChange={(values) => onChange(values.join(', '))}
              label={field.label}
              required={field.required}
              error={error}
              helpText={field.validationMessage}
            />
          );
        } else {
          // Single checkbox
          return (
            <CheckboxGroup
              name={field.key}
              options={[field.placeholder || 'Activer cette option']}
              value={value === 'true' ? [field.placeholder || 'Activer cette option'] : []}
              onChange={(values) => onChange(values.length > 0 ? 'true' : 'false')}
              label={field.label}
              required={field.required}
              error={error}
              helpText={field.validationMessage}
            />
          );
        }
      
      case 'radio':
        return (
          <RadioGroup
            name={field.key}
            options={field.options || []}
            value={value}
            onChange={onChange}
            label={field.label}
            required={field.required}
            error={error}
            helpText={field.validationMessage}
          />
        );
      
      default:
        return (
          <Input
            id={field.key}
            name={field.key}
            type="text"
            value={value}
            onChange={onChange}
            placeholder={field.placeholder}
            required={field.required}
            pattern={field.pattern}
            label={field.label}
            error={error}
            helpText={field.validationMessage}
          />
        );
    }
  };

  return (
    <div className={`form-field ${className}`}>
      {renderField()}
    </div>
  );
};
