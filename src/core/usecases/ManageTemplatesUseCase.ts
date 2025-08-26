import { Injectable, Inject } from '../di/DIContainer';
import { Result, SERVICE_TOKENS } from '../interfaces';
import { ITemplateRepository } from '../interfaces/ITemplateRepository';
import { IUserPreferencesService } from '../interfaces/IUserPreferencesService';
import { TemplateData } from '../types/template';
import { TemplateSearchCriteria } from '../repositories/FileTemplateRepository';

/**
 * Use case for managing templates
 * Handles CRUD operations and template organization
 */
@Injectable('ManageTemplatesUseCase')
export class ManageTemplatesUseCase {
    constructor(
        @Inject(SERVICE_TOKENS.ITemplateRepository) private templateRepository: ITemplateRepository,
        @Inject(SERVICE_TOKENS.IUserPreferencesService) private userPreferencesService: IUserPreferencesService
    ) {}

    /**
     * Get all templates with user preferences applied
     */
    async getAllTemplates(): Promise<Result<TemplateListResponse>> {
        try {
            const templates = await this.templateRepository.findAll();
            const preferences = this.userPreferencesService.getPreferences();
            
            // Apply user preferences
            const enrichedTemplates = templates.map(template => ({
                ...template,
                isFavorite: preferences.favoriteTemplates.includes(template.id),
                isRecent: preferences.recentTemplates.includes(template.id),
                recentIndex: preferences.recentTemplates.indexOf(template.id)
            }));

            // Sort: favorites first, then recent, then alphabetical
            enrichedTemplates.sort((a, b) => {
                if (a.isFavorite && !b.isFavorite) return -1;
                if (!a.isFavorite && b.isFavorite) return 1;
                
                if (a.isRecent && !b.isRecent) return -1;
                if (!a.isRecent && b.isRecent) return 1;
                
                if (a.isRecent && b.isRecent) {
                    return a.recentIndex - b.recentIndex;
                }
                
                return a.name.localeCompare(b.name);
            });

            const response: TemplateListResponse = {
                templates: enrichedTemplates,
                totalCount: templates.length,
                defaultCount: templates.filter(t => !t.isCustom).length,
                customCount: templates.filter(t => t.isCustom).length,
                favoriteCount: preferences.favoriteTemplates.length
            };

            return Result.ok(response);

        } catch (error) {
            return Result.fail(`Failed to get templates: ${error}`);
        }
    }

    /**
     * Get template by ID
     */
    async getTemplate(templateId: string): Promise<Result<TemplateData>> {
        try {
            const template = await this.templateRepository.findById(templateId);
            if (!template) {
                return Result.fail(`Template with id ${templateId} not found`);
            }

            return Result.ok(template);

        } catch (error) {
            return Result.fail(`Failed to get template: ${error}`);
        }
    }

    /**
     * Save custom template
     */
    async saveCustomTemplate(template: TemplateData): Promise<Result<string>> {
        try {
            // Validate template
            const validationResult = this.validateTemplate(template);
            if (!validationResult.isValid) {
                return Result.fail(`Template validation failed: ${validationResult.errors.join(', ')}`);
            }

            // Mark as custom
            template.isCustom = true;
            template.lastUsed = new Date();

            // Save template
            const success = await this.templateRepository.save(template);
            if (!success) {
                return Result.fail('Failed to save template');
            }

            return Result.ok(template.id);

        } catch (error) {
            return Result.fail(`Failed to save custom template: ${error}`);
        }
    }

    /**
     * Delete custom template
     */
    async deleteCustomTemplate(templateId: string): Promise<Result<boolean>> {
        try {
            // Check if template exists and is custom
            const template = await this.templateRepository.findById(templateId);
            if (!template) {
                return Result.fail(`Template with id ${templateId} not found`);
            }

            if (!template.isCustom) {
                return Result.fail('Cannot delete default templates');
            }

            // Remove from user preferences
            const preferences = this.userPreferencesService.getPreferences();
            const updatedFavorites = preferences.favoriteTemplates.filter(id => id !== templateId);
            const updatedRecent = preferences.recentTemplates.filter(id => id !== templateId);
            delete preferences.formData[templateId];

            this.userPreferencesService.savePreferences({
                ...preferences,
                favoriteTemplates: updatedFavorites,
                recentTemplates: updatedRecent
            });

            // Delete template
            const success = await this.templateRepository.delete(templateId);
            if (!success) {
                return Result.fail('Failed to delete template');
            }

            return Result.ok(true);

        } catch (error) {
            return Result.fail(`Failed to delete template: ${error}`);
        }
    }

    /**
     * Toggle template favorite status
     */
    async toggleFavorite(templateId: string): Promise<Result<boolean>> {
        try {
            // Check if template exists
            const template = await this.templateRepository.findById(templateId);
            if (!template) {
                return Result.fail(`Template with id ${templateId} not found`);
            }

            const isFavorite = this.userPreferencesService.toggleFavorite(templateId);
            return Result.ok(isFavorite);

        } catch (error) {
            return Result.fail(`Failed to toggle favorite: ${error}`);
        }
    }

    /**
     * Search templates
     */
    async searchTemplates(query: string, filters?: TemplateFilters): Promise<Result<TemplateData[]>> {
        try {
            const preferences = this.userPreferencesService.getPreferences();
            
            const searchCriteria: TemplateSearchCriteria = {
                name: query,
                category: filters?.category,
                tags: filters?.tags,
                isCustom: filters?.customOnly,
                favoriteOnly: filters?.favoriteOnly,
                favoriteTemplateIds: preferences.favoriteTemplates
            };

            const templates = await this.templateRepository.search(searchCriteria);
            return Result.ok(templates);

        } catch (error) {
            return Result.fail(`Failed to search templates: ${error}`);
        }
    }

    /**
     * Import template from YAML content
     */
    async importTemplate(yamlContent: string, fileName: string): Promise<Result<TemplateData>> {
        try {
            const template = this.templateRepository.loadFromContent(yamlContent, fileName);
            if (!template) {
                return Result.fail('Failed to parse YAML content');
            }

            // Validate imported template
            const validationResult = this.validateTemplate(template);
            if (!validationResult.isValid) {
                return Result.fail(`Template validation failed: ${validationResult.errors.join(', ')}`);
            }

            // Save as custom template
            const saveResult = await this.saveCustomTemplate(template);
            if (saveResult.isFailure) {
                return Result.fail(saveResult.error!);
            }

            return Result.ok(template);

        } catch (error) {
            return Result.fail(`Failed to import template: ${error}`);
        }
    }

    /**
     * Export template to YAML
     */
    async exportTemplate(templateId: string): Promise<Result<string>> {
        try {
            const template = await this.templateRepository.findById(templateId);
            if (!template) {
                return Result.fail(`Template with id ${templateId} not found`);
            }

            // Convert template to YAML-friendly format
            const yamlData = {
                id: template.id,
                name: template.name,
                description: template.description,
                category: template.category,
                tags: template.tags,
                fields: template.fields.map(field => ({
                    key: field.key,
                    label: field.label,
                    type: field.type,
                    required: field.required,
                    defaultValue: field.defaultValue,
                    placeholder: field.placeholder,
                    options: field.options,
                    dependsOn: field.dependsOn
                })),
                promptTemplate: template.promptTemplate
            };

            // Convert to YAML string (simplified - in real implementation use yaml library)
            const yamlString = JSON.stringify(yamlData, null, 2);
            return Result.ok(yamlString);

        } catch (error) {
            return Result.fail(`Failed to export template: ${error}`);
        }
    }

    /**
     * Get template statistics
     */
    async getStatistics(): Promise<Result<TemplateStatistics>> {
        try {
            const stats = await this.templateRepository.getStatistics();
            const preferences = this.userPreferencesService.getPreferences();
            const history = this.userPreferencesService.getHistory();

            const extendedStats: TemplateStatistics = {
                ...stats,
                favoriteCount: preferences.favoriteTemplates.length,
                recentCount: preferences.recentTemplates.length,
                historyCount: history.length,
                mostUsedTemplateId: this.getMostUsedTemplate(history)
            };

            return Result.ok(extendedStats);

        } catch (error) {
            return Result.fail(`Failed to get statistics: ${error}`);
        }
    }

    /**
     * Validate template structure
     */
    private validateTemplate(template: TemplateData): { isValid: boolean; errors: string[] } {
        const errors: string[] = [];

        if (!template.id || template.id.trim() === '') {
            errors.push('Template ID is required');
        }

        if (!template.name || template.name.trim() === '') {
            errors.push('Template name is required');
        }

        if (!template.fields || !Array.isArray(template.fields)) {
            errors.push('Template must have fields array');
        } else {
            template.fields.forEach((field, index) => {
                if (!field.key || field.key.trim() === '') {
                    errors.push(`Field ${index + 1}: key is required`);
                }
                if (!field.label || field.label.trim() === '') {
                    errors.push(`Field ${index + 1}: label is required`);
                }
                if (!field.type) {
                    errors.push(`Field ${index + 1}: type is required`);
                }
            });
        }

        return {
            isValid: errors.length === 0,
            errors
        };
    }

    /**
     * Get most used template from history
     */
    private getMostUsedTemplate(history: any[]): string | undefined {
        const templateCounts = new Map<string, number>();
        
        history.forEach(item => {
            const count = templateCounts.get(item.templateId) || 0;
            templateCounts.set(item.templateId, count + 1);
        });

        let mostUsed: string | undefined;
        let maxCount = 0;
        
        templateCounts.forEach((count, templateId) => {
            if (count > maxCount) {
                maxCount = count;
                mostUsed = templateId;
            }
        });

        return mostUsed;
    }
}

/**
 * Response models
 */
export interface TemplateListResponse {
    templates: EnrichedTemplateData[];
    totalCount: number;
    defaultCount: number;
    customCount: number;
    favoriteCount: number;
}

export interface EnrichedTemplateData extends TemplateData {
    isFavorite: boolean;
    isRecent: boolean;
    recentIndex: number;
}

export interface TemplateFilters {
    category?: string;
    tags?: string[];
    customOnly?: boolean;
    favoriteOnly?: boolean;
}

export interface TemplateStatistics {
    totalTemplates: number;
    defaultTemplates: number;
    customTemplates: number;
    categories: string[];
    tags: string[];
    lastUpdated: Date;
    favoriteCount: number;
    recentCount: number;
    historyCount: number;
    mostUsedTemplateId?: string;
}
