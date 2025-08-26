import { TemplateData, TemplateField } from '../types/template';

/**
 * Interface for template validation
 */
export interface ITemplateValidator {
    /**
     * Validate form data against template
     */
    validate(template: TemplateData, formData: { [key: string]: string }): ValidationResult;

    /**
     * Validate individual field
     */
    validateField(field: TemplateField, value: string): string[];

    /**
     * Get visible fields based on dependencies
     */
    getVisibleFields(template: TemplateData, formData: { [key: string]: string }): TemplateField[];
}

/**
 * Validation result
 */
export interface ValidationResult {
    isValid: boolean;
    errors: string[];
}

/**
 * Field validation errors
 */
export interface FieldValidationResult {
    fieldKey: string;
    errors: string[];
}
