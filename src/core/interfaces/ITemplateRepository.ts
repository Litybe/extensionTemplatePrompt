import { TemplateData, TemplateSearchCriteria, TemplateStatistics } from '../types/template';

/**
 * Interface for template repository operations
 */
export interface ITemplateRepository {
    /**
     * Find all templates
     */
    findAll(): Promise<TemplateData[]>;

    /**
     * Find template by id
     */
    findById(id: string): Promise<TemplateData | null>;

    /**
     * Save template
     */
    save(template: TemplateData): Promise<boolean>;

    /**
     * Delete template
     */
    delete(id: string): Promise<boolean>;

    /**
     * Get default templates
     */
    getDefaultTemplates(): Promise<TemplateData[]>;

    /**
     * Get custom templates
     */
    getCustomTemplates(): Promise<TemplateData[]>;

    /**
     * Get custom templates path
     */
    getCustomTemplatesPath(): string;

    /**
     * Load template from content
     */
    loadFromContent(yamlContent: string, fileName: string): TemplateData | null;

    /**
     * Reload templates from storage
     */
    reload(): Promise<void>;

    /**
     * Search templates by criteria
     */
    search(criteria: TemplateSearchCriteria): Promise<TemplateData[]>;

    /**
     * Get template statistics
     */
    getStatistics(): Promise<TemplateStatistics>;
}
