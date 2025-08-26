import { Injectable } from '../di/DIContainer';
import { ITemplateValidator, ValidationResult } from '../interfaces/ITemplateValidator';
import { SERVICE_TOKENS } from '../interfaces';
import { TemplateData, TemplateField } from '../types/template';

/**
 * Service responsible for template validation operations only
 * Follows Single Responsibility Principle
 */
@Injectable(SERVICE_TOKENS.TemplateValidator)
export class TemplateValidationService implements ITemplateValidator {

    /**
     * Validate form data against template
     */
    validate(template: TemplateData, formData: { [key: string]: string }): ValidationResult {
        const errors: string[] = [];
        const visibleFields = this.getVisibleFields(template, formData);

        for (const field of visibleFields) {
            const value = formData[field.key];
            const fieldErrors = this.validateField(field, value);
            errors.push(...fieldErrors.map(error => `${field.label}: ${error}`));
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Validate individual field
     */
    validateField(field: TemplateField, value: string): string[] {
        const errors: string[] = [];

        // Required field validation
        if (field.required && (!value || value.trim() === '')) {
            errors.push('Ce champ est obligatoire');
        }

        // Skip other validations if field is empty and not required
        if (!value || value.trim() === '') {
            return errors;
        }

        // Pattern validation
        if (field.pattern && !new RegExp(field.pattern).test(value)) {
            errors.push(field.validationMessage || 'Format invalide');
        }

        // Type-specific validation
        switch (field.type) {
            case 'number':
                errors.push(...this.validateNumberField(field, value));
                break;
            case 'email':
                errors.push(...this.validateEmailField(value));
                break;
            case 'url':
                errors.push(...this.validateUrlField(value));
                break;
            case 'date':
                errors.push(...this.validateDateField(value));
                break;
            default:
                // No additional validation needed for text, multiline, select, checkbox, radio
                break;
        }

        return errors;
    }

    /**
     * Get visible fields based on dependencies
     */
    getVisibleFields(template: TemplateData, formData: { [key: string]: string }): TemplateField[] {
        return template.fields.filter(field => {
            if (!field.dependsOn) {
                return true;
            }

            const dependentValue = formData[field.dependsOn.field];
            return this.evaluateCondition(field.dependsOn, dependentValue);
        });
    }

    /**
     * Validate number field
     */
    private validateNumberField(field: TemplateField, value: string): string[] {
        const errors: string[] = [];
        const numValue = parseFloat(value);

        if (isNaN(numValue)) {
            errors.push('Doit être un nombre valide');
            return errors;
        }

        if (field.min !== undefined && numValue < field.min) {
            errors.push(`Doit être supérieur ou égal à ${field.min}`);
        }

        if (field.max !== undefined && numValue > field.max) {
            errors.push(`Doit être inférieur ou égal à ${field.max}`);
        }

        if (field.step !== undefined) {
            const remainder = (numValue - (field.min || 0)) % field.step;
            if (Math.abs(remainder) > 0.0001) { // Floating point precision
                errors.push(`Doit être un multiple de ${field.step}`);
            }
        }

        return errors;
    }

    /**
     * Validate email field
     */
    private validateEmailField(value: string): string[] {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
            return ['Adresse email invalide'];
        }
        return [];
    }

    /**
     * Validate URL field
     */
    private validateUrlField(value: string): string[] {
        try {
            new URL(value);
            return [];
        } catch {
            return ['URL invalide'];
        }
    }

    /**
     * Validate date field
     */
    private validateDateField(value: string): string[] {
        const date = new Date(value);
        if (isNaN(date.getTime())) {
            return ['Date invalide'];
        }
        return [];
    }

    /**
     * Evaluate condition with advanced operators
     */
    private evaluateCondition(condition: any, dependentValue: string | undefined): boolean {
        const operator = condition.operator || '==';
        const value = condition.value;
        const depValue = dependentValue || '';

        switch (operator) {
            case '!=':
                return depValue !== value;
            case '>':
                return parseFloat(depValue) > parseFloat(value);
            case '<':
                return parseFloat(depValue) < parseFloat(value);
            case '>=':
                return parseFloat(depValue) >= parseFloat(value);
            case '<=':
                return parseFloat(depValue) <= parseFloat(value);
            case 'contains':
                return depValue.includes(value);
            case 'startsWith':
                return depValue.startsWith(value);
            case 'endsWith':
                return depValue.endsWith(value);
            case 'regex':
                try {
                    return new RegExp(value).test(depValue);
                } catch {
                    return false;
                }
            case '==':
            default:
                return depValue === value;
        }
    }
}
