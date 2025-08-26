import { TemplateData } from '../types/template';

/**
 * Interface for prompt generation
 */
export interface IPromptGenerator {
    /**
     * Generate prompt from template and form data
     */
    generate(template: TemplateData, formData: { [key: string]: string }, options?: PromptGenerationOptions): string;

    /**
     * Process conditional blocks in template
     */
    processConditionalBlocks(prompt: string, formData: { [key: string]: string }): string;

    /**
     * Add student mode instructions
     */
    addStudentModeInstructions(prompt: string): string;

    /**
     * Generate default prompt when no template provided
     */
    generateDefault(template: TemplateData, formData: { [key: string]: string }): string;
}

/**
 * Prompt generation options
 */
export interface PromptGenerationOptions {
    includeStudentMode?: boolean;
    processConditionals?: boolean;
    useDefaultIfEmpty?: boolean;
}
