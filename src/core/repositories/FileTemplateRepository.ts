import * as vscode from 'vscode';
import { Injectable } from '../di/DIContainer';
import { ITemplateRepository } from '../interfaces/ITemplateRepository';
import { SERVICE_TOKENS } from '../interfaces';
import { TemplateData } from '../types/template';
import { TemplateLoader } from '../../templates/loader/templateLoader';

/**
 * File-based implementation of template repository
 * Follows Single Responsibility Principle - only handles data access
 */
@Injectable(SERVICE_TOKENS.ITemplateRepository)
export class FileTemplateRepository implements ITemplateRepository {
    private templateLoader: TemplateLoader;
    private templates: TemplateData[] = [];
    private isLoaded = false;

    constructor(private readonly context: vscode.ExtensionContext) {
        this.templateLoader = new TemplateLoader(context);
    }

    /**
     * Find all templates
     */
    async findAll(): Promise<TemplateData[]> {
        await this.ensureLoaded();
        return [...this.templates]; // Return copy to prevent mutations
    }

    /**
     * Find template by id
     */
    async findById(id: string): Promise<TemplateData | null> {
        await this.ensureLoaded();
        const template = this.templates.find(t => t.id === id);
        return template ? { ...template } : null; // Return copy
    }

    /**
     * Save template (for custom templates)
     */
    async save(template: TemplateData): Promise<boolean> {
        try {
            const success = this.templateLoader.saveCustomTemplate(template);
            if (success) {
                await this.reload(); // Reload to get updated list
            }
            return success;
        } catch (error) {
            console.error('Error saving template:', error);
            return false;
        }
    }

    /**
     * Delete template (for custom templates only)
     */
    async delete(id: string): Promise<boolean> {
        try {
            const success = this.templateLoader.deleteCustomTemplate(id);
            if (success) {
                await this.reload(); // Reload to get updated list
            }
            return success;
        } catch (error) {
            console.error('Error deleting template:', error);
            return false;
        }
    }

    /**
     * Get default templates only
     */
    async getDefaultTemplates(): Promise<TemplateData[]> {
        await this.ensureLoaded();
        return this.templates.filter(t => !t.isCustom);
    }

    /**
     * Get custom templates only
     */
    async getCustomTemplates(): Promise<TemplateData[]> {
        await this.ensureLoaded();
        return this.templates.filter(t => t.isCustom);
    }

    /**
     * Get custom templates path
     */
    getCustomTemplatesPath(): string {
        return this.templateLoader.getCustomTemplatesPath();
    }

    /**
     * Load template from YAML content
     */
    loadFromContent(yamlContent: string, fileName: string): TemplateData | null {
        try {
            return this.templateLoader.loadTemplateFromContent(yamlContent, fileName);
        } catch (error) {
            console.error('Error loading template from content:', error);
            return null;
        }
    }

    /**
     * Reload templates from storage
     */
    async reload(): Promise<void> {
        try {
            this.templates = this.templateLoader.loadAllTemplates();
            this.isLoaded = true;
        } catch (error) {
            console.error('Error reloading templates:', error);
            throw new Error(`Failed to reload templates: ${error}`);
        }
    }

    /**
     * Search templates by criteria
     */
    async search(criteria: TemplateSearchCriteria): Promise<TemplateData[]> {
        await this.ensureLoaded();
        
        let results = [...this.templates];
        
        // Filter by name
        if (criteria.name) {
            const nameQuery = criteria.name.toLowerCase();
            results = results.filter(t => 
                t.name.toLowerCase().includes(nameQuery) ||
                t.description.toLowerCase().includes(nameQuery)
            );
        }
        
        // Filter by category
        if (criteria.category) {
            results = results.filter(t => t.category === criteria.category);
        }
        
        // Filter by tags
        if (criteria.tags && criteria.tags.length > 0) {
            results = results.filter(t => 
                t.tags && criteria.tags!.some(tag => t.tags!.includes(tag))
            );
        }
        
        // Filter by type (default/custom)
        if (criteria.isCustom !== undefined) {
            results = results.filter(t => !!t.isCustom === criteria.isCustom);
        }
        
        // Filter by favorites
        if (criteria.favoriteOnly && criteria.favoriteTemplateIds) {
            results = results.filter(t => criteria.favoriteTemplateIds!.includes(t.id));
        }
        
        return results;
    }

    /**
     * Get templates statistics
     */
    async getStatistics(): Promise<TemplateStatistics> {
        await this.ensureLoaded();
        
        const defaultTemplates = this.templates.filter(t => !t.isCustom);
        const customTemplates = this.templates.filter(t => t.isCustom);
        
        // Get categories
        const categories = new Set<string>();
        const tags = new Set<string>();
        
        this.templates.forEach(template => {
            if (template.category) categories.add(template.category);
            if (template.tags) template.tags.forEach(tag => tags.add(tag));
        });
        
        return {
            totalTemplates: this.templates.length,
            defaultTemplates: defaultTemplates.length,
            customTemplates: customTemplates.length,
            categories: Array.from(categories),
            tags: Array.from(tags),
            lastUpdated: new Date()
        };
    }

    /**
     * Ensure templates are loaded
     */
    private async ensureLoaded(): Promise<void> {
        if (!this.isLoaded) {
            await this.reload();
        }
    }
}

/**
 * Template search criteria
 */
export interface TemplateSearchCriteria {
    name?: string;
    category?: string;
    tags?: string[];
    isCustom?: boolean;
    favoriteOnly?: boolean;
    favoriteTemplateIds?: string[];
}

/**
 * Template statistics
 */
export interface TemplateStatistics {
    totalTemplates: number;
    defaultTemplates: number;
    customTemplates: number;
    categories: string[];
    tags: string[];
    lastUpdated: Date;
}
