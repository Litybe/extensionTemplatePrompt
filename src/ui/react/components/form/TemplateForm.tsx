import React, { useState, useEffect } from 'react';
import { TemplateData, TemplateField } from '../../types';
import { FormField } from './FormField';
import { Button } from '../common/Button';
import './TemplateForm.css';

export interface FormData {
  [key: string]: string;
}

export interface TemplateFormProps {
  template: TemplateData;
  initialData?: FormData;
  onSubmit: (formData: FormData) => void;
  onPreviewUpdate?: (formData: FormData) => void;
  onGoBack?: () => void;
  className?: string;
}

export const TemplateForm: React.FC<TemplateFormProps> = ({
  template,
  initialData = {},
  onSubmit,
  onPreviewUpdate,
  onGoBack,
  className = ''
}) => {
  const [formData, setFormData] = useState<FormData>(initialData);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [visibleFields, setVisibleFields] = useState<Set<string>>(new Set());

  // Initialize form data with default values
  useEffect(() => {
    const initialFormData: FormData = { ...initialData };
    
    template.fields.forEach(field => {
      if (!(field.key in initialFormData)) {
        initialFormData[field.key] = field.defaultValue || '';
      }
    });
    
    setFormData(initialFormData);
  }, [template.fields, initialData]);

  // Update visible fields based on dependencies
  useEffect(() => {
    const newVisibleFields = new Set<string>();
    
    template.fields.forEach(field => {
      if (!field.dependsOn) {
        newVisibleFields.add(field.key);
      } else {
        const dependentValue = formData[field.dependsOn.field];
        const isVisible = evaluateCondition(field.dependsOn, dependentValue);
        if (isVisible) {
          newVisibleFields.add(field.key);
        }
      }
    });
    
    setVisibleFields(newVisibleFields);
  }, [formData, template.fields]);

  // Update preview when form data changes
  useEffect(() => {
    onPreviewUpdate?.(formData);
  }, [formData, onPreviewUpdate]);

  const evaluateCondition = (condition: any, dependentValue: string): boolean => {
    const operator = condition.operator || '==';
    const value = condition.value;
    
    switch (operator) {
      case '!=':
        return dependentValue !== value;
      case '>':
        return parseFloat(dependentValue) > parseFloat(value);
      case '<':
        return parseFloat(dependentValue) < parseFloat(value);
      case 'contains':
        return Boolean(dependentValue && typeof dependentValue === 'string' && dependentValue.includes(value));
      case 'startsWith':
        return Boolean(dependentValue && typeof dependentValue === 'string' && dependentValue.startsWith(value));
      case 'endsWith':
        return Boolean(dependentValue && typeof dependentValue === 'string' && dependentValue.endsWith(value));
      case '==':
      default:
        return dependentValue === value;
    }
  };

  const validateField = (field: TemplateField, value: string): string[] => {
    const fieldErrors: string[] = [];
    
    // Required validation
    if (field.required && (!value || value.trim() === '')) {
      fieldErrors.push('Ce champ est obligatoire');
    }
    
    // Pattern validation
    if (field.pattern && value && !new RegExp(field.pattern).test(value)) {
      fieldErrors.push(field.validationMessage || 'Format invalide');
    }
    
    // Numeric validation
    if (field.type === 'number' && value) {
      const numValue = parseFloat(value);
      if (field.min !== undefined && numValue < field.min) {
        fieldErrors.push(`La valeur doit être supérieure ou égale à ${field.min}`);
      }
      if (field.max !== undefined && numValue > field.max) {
        fieldErrors.push(`La valeur doit être inférieure ou égale à ${field.max}`);
      }
    }
    
    return fieldErrors;
  };

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    let isValid = true;
    
    template.fields.forEach(field => {
      if (visibleFields.has(field.key)) {
        const value = formData[field.key] || '';
        const fieldErrors = validateField(field, value);
        
        if (fieldErrors.length > 0) {
          isValid = false;
          newErrors[field.key] = fieldErrors[0];
        }
      }
    });
    
    setErrors(newErrors);
    return isValid;
  };

  const handleFieldChange = (fieldKey: string, value: string) => {
    const newFormData = { ...formData, [fieldKey]: value };
    setFormData(newFormData);
    
    // Clear error for this field
    if (errors[fieldKey]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[fieldKey];
        return newErrors;
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validateForm()) {
      onSubmit(formData);
    }
  };

  const visibleFieldsList = template.fields.filter(field => visibleFields.has(field.key));

  return (
    <div className={`template-form ${className}`}>
      <div className="template-form__header">
        <h2 className="template-form__title">📝 {template.name}</h2>
        <p className="template-form__description">{template.description}</p>
      </div>
      
      <form className="template-form__form" onSubmit={handleSubmit}>
        <div className="template-form__fields">
          {visibleFieldsList.map((field) => (
            <FormField
              key={field.key}
              field={field}
              value={formData[field.key] || ''}
              error={errors[field.key]}
              onChange={(value) => handleFieldChange(field.key, value)}
            />
          ))}
        </div>
        
        <div className="template-form__actions">
          {onGoBack && (
            <Button
              type="button"
              variant="secondary"
              onClick={onGoBack}
              icon="←"
            >
              Retour à l'accueil
            </Button>
          )}
          <Button
            type="submit"
            variant="primary"
            icon="🚀"
          >
            Générer le prompt
          </Button>
        </div>
      </form>
    </div>
  );
};
