import { Injectable, Inject } from '../di/DIContainer';
import { Result, SERVICE_TOKENS } from '../interfaces';
import { ITemplateRepository } from '../interfaces/ITemplateRepository';
import { ITemplateValidator } from '../interfaces/ITemplateValidator';
import { IPromptGenerator } from '../interfaces/IPromptGenerator';
import { IUserPreferencesService } from '../interfaces/IUserPreferencesService';
import { PromptGenerationOptions } from '../interfaces/IPromptGenerator';
import { PromptFormat } from '../types';

/**
 * Use case for generating prompts
 * Orchestrates the interaction between multiple services
 * Follows Clean Architecture principles
 */
@Injectable('GeneratePromptUseCase')
export class GeneratePromptUseCase {
    constructor(
        @Inject(SERVICE_TOKENS.ITemplateRepository) private templateRepository: ITemplateRepository,
        @Inject(SERVICE_TOKENS.ITemplateValidator) private templateValidator: ITemplateValidator,
        @Inject(SERVICE_TOKENS.IPromptGenerator) private promptGenerator: IPromptGenerator,
        @Inject(SERVICE_TOKENS.IUserPreferencesService) private userPreferencesService: IUserPreferencesService
    ) {}

    /**
     * Execute the use case
     */
    async execute(request: GeneratePromptRequest): Promise<Result<GeneratePromptResponse>> {
        try {
            // 1. Get template
            const template = await this.templateRepository.findById(request.templateId);
            if (!template) {
                return Result.fail(`Template with id ${request.templateId} not found`);
            }

            // 2. Validate form data
            const validation = this.templateValidator.validate(template, request.formData);
            if (!validation.isValid) {
                return Result.fail(`Validation failed: ${validation.errors.join(', ')}`);
            }

            // 3. Generate prompt with format
            const promptService = this.promptGenerator as any; // Type assertion for extended service
            const prompt = promptService.generateWithFormat ? 
                promptService.generateWithFormat(template, request.formData, request.format || PromptFormat.NORMAL, request.options) :
                this.promptGenerator.generate(template, request.formData, request.options);
            if (!prompt || prompt.trim() === '') {
                return Result.fail('Generated prompt is empty');
            }

            // 4. Update user preferences (recent templates)
            this.userPreferencesService.addToRecent(request.templateId);

            // 5. Add to history if requested
            if (request.saveToHistory !== false) {
                this.userPreferencesService.addToHistory(
                    template.id,
                    template.name,
                    prompt,
                    request.formData
                );
            }

            // 6. Save form data for auto-restore if enabled
            const preferences = this.userPreferencesService.getPreferences();
            if (preferences.autoSave) {
                this.userPreferencesService.saveFormData(request.templateId, request.formData);
            }

            // 7. Return successful result
            const response: GeneratePromptResponse = {
                prompt,
                templateName: template.name,
                templateId: template.id,
                formData: request.formData,
                metadata: {
                    generatedAt: new Date(),
                    templateVersion: template.version || '1.0',
                    wordCount: this.countWords(prompt),
                    characterCount: prompt.length,
                    hasStudentMode: request.formData.studentMode === 'true'
                }
            };

            return Result.ok(response);

        } catch (error) {
            console.error('Error in GeneratePromptUseCase:', error);
            return Result.fail(`Failed to generate prompt: ${error}`);
        }
    }

    /**
     * Preview prompt without saving to history
     */
    async preview(request: PreviewPromptRequest): Promise<Result<string>> {
        try {
            // 1. Get template
            const template = await this.templateRepository.findById(request.templateId);
            if (!template) {
                return Result.fail(`Template with id ${request.templateId} not found`);
            }

            // 2. Generate prompt preview (no validation for real-time updates)
            const promptService = this.promptGenerator as any; // Type assertion for extended service
            const prompt = promptService.generateWithFormat ? 
                promptService.generateWithFormat(template, request.formData, request.format || PromptFormat.NORMAL, request.options) :
                this.promptGenerator.generate(template, request.formData, request.options);
            
            return Result.ok(prompt);

        } catch (error) {
            console.error('Error in GeneratePromptUseCase.preview:', error);
            return Result.fail(`Failed to generate prompt preview: ${error}`);
        }
    }

    /**
     * Validate form data without generating prompt
     */
    async validateOnly(request: ValidateFormRequest): Promise<Result<ValidationResponse>> {
        try {
            // 1. Get template
            const template = await this.templateRepository.findById(request.templateId);
            if (!template) {
                return Result.fail(`Template with id ${request.templateId} not found`);
            }

            // 2. Validate form data
            const validation = this.templateValidator.validate(template, request.formData);
            
            // 3. Get visible fields
            const visibleFields = this.templateValidator.getVisibleFields(template, request.formData);
            
            const response: ValidationResponse = {
                isValid: validation.isValid,
                errors: validation.errors,
                visibleFields: visibleFields.map(f => f.key),
                completionPercentage: this.calculateCompletionPercentage(visibleFields, request.formData)
            };

            return Result.ok(response);

        } catch (error) {
            console.error('Error in GeneratePromptUseCase.validateOnly:', error);
            return Result.fail(`Failed to validate form: ${error}`);
        }
    }

    /**
     * Calculate form completion percentage
     */
    private calculateCompletionPercentage(visibleFields: any[], formData: { [key: string]: string }): number {
        if (visibleFields.length === 0) return 100;
        
        const completedFields = visibleFields.filter(field => {
            const value = formData[field.key];
            return value && value.trim() !== '';
        }).length;
        
        return Math.round((completedFields / visibleFields.length) * 100);
    }

    /**
     * Count words in text
     */
    private countWords(text: string): number {
        return text.trim().split(/\s+/).filter(word => word.length > 0).length;
    }
}

/**
 * Request models
 */
export interface GeneratePromptRequest {
    templateId: string;
    formData: { [key: string]: string };
    format?: PromptFormat;
    options?: PromptGenerationOptions;
    saveToHistory?: boolean;
}

export interface PreviewPromptRequest {
    templateId: string;
    formData: { [key: string]: string };
    format?: PromptFormat;
    options?: PromptGenerationOptions;
}

export interface ValidateFormRequest {
    templateId: string;
    formData: { [key: string]: string };
}

/**
 * Response models
 */
export interface GeneratePromptResponse {
    prompt: string;
    templateName: string;
    templateId: string;
    formData: { [key: string]: string };
    metadata: PromptMetadata;
}

export interface ValidationResponse {
    isValid: boolean;
    errors: string[];
    visibleFields: string[];
    completionPercentage: number;
}

export interface PromptMetadata {
    generatedAt: Date;
    templateVersion: string;
    wordCount: number;
    characterCount: number;
    hasStudentMode: boolean;
}
