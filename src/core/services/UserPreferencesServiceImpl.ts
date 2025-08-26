import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { Injectable } from '../di/DIContainer';
import { IUserPreferencesService } from '../interfaces/IUserPreferencesService';
import { SERVICE_TOKENS } from '../interfaces';
import { UserPreferences, PromptHistory } from '../types/template';

/**
 * Implementation of user preferences service
 * Follows Single Responsibility Principle
 */
@Injectable(SERVICE_TOKENS.IUserPreferencesService)
export class UserPreferencesServiceImpl implements IUserPreferencesService {
    private preferences: UserPreferences;
    private history: PromptHistory[] = [];
    private readonly preferencesPath: string;
    private readonly historyPath: string;

    constructor(private readonly context: vscode.ExtensionContext) {
        // Initialize paths
        const storagePath = context.globalStorageUri?.fsPath || context.extensionPath;
        this.preferencesPath = path.join(storagePath, 'preferences.json');
        this.historyPath = path.join(storagePath, 'history.json');
        
        // Ensure storage directory exists
        this.ensureStorageDirectory(storagePath);
        
        // Load existing data
        this.preferences = this.loadPreferences();
        this.history = this.loadHistory();
    }

    /**
     * Get user preferences
     */
    getPreferences(): UserPreferences {
        return { ...this.preferences }; // Return copy to prevent mutations
    }

    /**
     * Save user preferences
     */
    savePreferences(preferences: UserPreferences): void {
        this.preferences = { ...preferences };
        this.persistPreferences();
    }

    /**
     * Add template to recent
     */
    addToRecent(templateId: string): void {
        const recent = [...this.preferences.recentTemplates];
        
        // Remove if already exists
        const existingIndex = recent.indexOf(templateId);
        if (existingIndex !== -1) {
            recent.splice(existingIndex, 1);
        }
        
        // Add to beginning
        recent.unshift(templateId);
        
        // Keep only last 10
        if (recent.length > 10) {
            recent.splice(10);
        }
        
        this.preferences.recentTemplates = recent;
        this.persistPreferences();
    }

    /**
     * Toggle template favorite status
     */
    toggleFavorite(templateId: string): boolean {
        const favorites = [...this.preferences.favoriteTemplates];
        const index = favorites.indexOf(templateId);
        
        if (index !== -1) {
            // Remove from favorites
            favorites.splice(index, 1);
            this.preferences.favoriteTemplates = favorites;
            this.persistPreferences();
            return false;
        } else {
            // Add to favorites
            favorites.push(templateId);
            this.preferences.favoriteTemplates = favorites;
            this.persistPreferences();
            return true;
        }
    }

    /**
     * Toggle theme
     */
    toggleTheme(): 'dark' | 'light' {
        const newTheme = this.preferences.theme === 'dark' ? 'light' : 'dark';
        this.preferences.theme = newTheme;
        this.persistPreferences();
        return newTheme;
    }

    /**
     * Add to history
     */
    addToHistory(templateId: string, templateName: string, prompt: string, formData: { [key: string]: string }): void {
        const historyItem: PromptHistory = {
            id: this.generateHistoryId(),
            templateId,
            templateName,
            prompt,
            formData: { ...formData },
            timestamp: new Date(),
            isFavorite: false
        };
        
        // Add to beginning of history
        this.history.unshift(historyItem);
        
        // Keep only last 100 items
        if (this.history.length > 100) {
            this.history.splice(100);
        }
        
        this.persistHistory();
    }

    /**
     * Get history
     */
    getHistory(limit?: number): PromptHistory[] {
        const historyItems = [...this.history]; // Return copy
        return limit ? historyItems.slice(0, limit) : historyItems;
    }

    /**
     * Remove from history
     */
    removeFromHistory(historyId: string): void {
        const index = this.history.findIndex(item => item.id === historyId);
        if (index !== -1) {
            this.history.splice(index, 1);
            this.persistHistory();
        }
    }

    /**
     * Clear history
     */
    clearHistory(): void {
        this.history = [];
        this.persistHistory();
    }

    /**
     * Save form data for auto-restore
     */
    saveFormData(templateId: string, formData: { [key: string]: string }): void {
        this.preferences.formData[templateId] = { ...formData };
        this.persistPreferences();
    }

    /**
     * Get saved form data
     */
    getSavedFormData(templateId: string): { [key: string]: string } | null {
        const formData = this.preferences.formData[templateId];
        return formData ? { ...formData } : null;
    }

    /**
     * Toggle history item favorite status
     */
    toggleHistoryFavorite(historyId: string): boolean {
        const item = this.history.find(h => h.id === historyId);
        if (item) {
            item.isFavorite = !item.isFavorite;
            this.persistHistory();
            return item.isFavorite;
        }
        return false;
    }

    /**
     * Get favorite history items
     */
    getFavoriteHistory(): PromptHistory[] {
        return this.history.filter(item => item.isFavorite);
    }

    /**
     * Search history
     */
    searchHistory(query: string): PromptHistory[] {
        const lowerQuery = query.toLowerCase();
        return this.history.filter(item => 
            item.templateName.toLowerCase().includes(lowerQuery) ||
            item.prompt.toLowerCase().includes(lowerQuery)
        );
    }

    /**
     * Load preferences from file
     */
    private loadPreferences(): UserPreferences {
        try {
            if (fs.existsSync(this.preferencesPath)) {
                const content = fs.readFileSync(this.preferencesPath, 'utf8');
                const data = JSON.parse(content);
                return {
                    theme: data.theme || 'dark',
                    autoSave: data.autoSave ?? true,
                    showPreview: data.showPreview ?? true,
                    favoriteTemplates: data.favoriteTemplates || [],
                    recentTemplates: data.recentTemplates || [],
                    formData: data.formData || {},
                    ...data
                };
            }
        } catch (error) {
            console.error('Error loading preferences:', error);
        }
        
        // Return default preferences
        return {
            theme: 'dark',
            autoSave: true,
            showPreview: true,
            favoriteTemplates: [],
            recentTemplates: [],
            formData: {}
        };
    }

    /**
     * Load history from file
     */
    private loadHistory(): PromptHistory[] {
        try {
            if (fs.existsSync(this.historyPath)) {
                const content = fs.readFileSync(this.historyPath, 'utf8');
                const data = JSON.parse(content);
                return Array.isArray(data) ? data.map(item => ({
                    ...item,
                    timestamp: new Date(item.timestamp)
                })) : [];
            }
        } catch (error) {
            console.error('Error loading history:', error);
        }
        
        return [];
    }

    /**
     * Persist preferences to file
     */
    private persistPreferences(): void {
        try {
            const content = JSON.stringify(this.preferences, null, 2);
            fs.writeFileSync(this.preferencesPath, content, 'utf8');
        } catch (error) {
            console.error('Error saving preferences:', error);
            vscode.window.showErrorMessage(`Erreur lors de la sauvegarde des préférences: ${error}`);
        }
    }

    /**
     * Persist history to file
     */
    private persistHistory(): void {
        try {
            const content = JSON.stringify(this.history, null, 2);
            fs.writeFileSync(this.historyPath, content, 'utf8');
        } catch (error) {
            console.error('Error saving history:', error);
            vscode.window.showErrorMessage(`Erreur lors de la sauvegarde de l'historique: ${error}`);
        }
    }

    /**
     * Ensure storage directory exists
     */
    private ensureStorageDirectory(storagePath: string): void {
        try {
            if (!fs.existsSync(storagePath)) {
                fs.mkdirSync(storagePath, { recursive: true });
            }
        } catch (error) {
            console.error('Error creating storage directory:', error);
        }
    }

    /**
     * Generate unique history ID
     */
    private generateHistoryId(): string {
        return `history_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
}
