import { Injectable } from '../di/DIContainer';
import { ITemplateRepository } from '../interfaces/ITemplateRepository';
import { SERVICE_TOKENS } from '../interfaces';
import { TemplateData, TemplateField } from '../types/template';

/**
 * Service responsible for template management operations only
 * Follows Single Responsibility Principle
 */
@Injectable(SERVICE_TOKENS.TemplateManagementService)
export class TemplateManagementService {
    constructor(
        private readonly templateRepository: ITemplateRepository
    ) {}

    /**
     * Get all templates with student mode field added
     */
    async getAllTemplates(): Promise<TemplateData[]> {
        const templates = await this.templateRepository.findAll();
        return templates.map(template => this.addStudentModeField(template));
    }

    /**
     * Get template by ID with student mode field added
     */
    async getTemplateById(id: string): Promise<TemplateData | null> {
        const template = await this.templateRepository.findById(id);
        return template ? this.addStudentModeField(template) : null;
    }

    /**
     * Get default templates
     */
    async getDefaultTemplates(): Promise<TemplateData[]> {
        return await this.templateRepository.getDefaultTemplates();
    }

    /**
     * Get custom templates
     */
    async getCustomTemplates(): Promise<TemplateData[]> {
        return await this.templateRepository.getCustomTemplates();
    }

    /**
     * Save a new template
     */
    async saveTemplate(template: TemplateData): Promise<boolean> {
        return await this.templateRepository.save(template);
    }

    /**
     * Delete a template
     */
    async deleteTemplate(id: string): Promise<boolean> {
        return await this.templateRepository.delete(id);
    }

    /**
     * Load template from YAML content
     */
    loadTemplateFromContent(yamlContent: string, fileName: string): TemplateData | null {
        return this.templateRepository.loadFromContent(yamlContent, fileName);
    }

    /**
     * Get custom templates path
     */
    getCustomTemplatesPath(): string {
        return this.templateRepository.getCustomTemplatesPath();
    }

    /**
     * Reload templates from storage
     */
    async reloadTemplates(): Promise<void> {
        await this.templateRepository.reload();
    }

    /**
     * Add student mode field to template if it doesn't exist
     * This is a UI enhancement that should be handled at the presentation layer
     * But keeping it here for backwards compatibility during refactoring
     */
    private addStudentModeField(template: TemplateData): TemplateData {
        // Check if student mode field already exists
        const hasStudentMode = template.fields.some(field => field.key === 'studentMode');
        
        if (!hasStudentMode) {
            const studentModeField: TemplateField = {
                key: 'studentMode',
                label: '🎓 Mode étudiant',
                type: 'checkbox',
                required: false,
                defaultValue: 'false',
                placeholder: 'Activer pour des explications détaillées étape par étape'
            };
            
            return {
                ...template,
                fields: [...template.fields, studentModeField]
            };
        }
        
        return template;
    }
}
