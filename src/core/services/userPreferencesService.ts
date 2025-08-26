import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { UserPreferences, PromptHistory, TemplateData } from '../types/template';

export class UserPreferencesService {
    private context: vscode.ExtensionContext;
    private preferences: UserPreferences;
    private history: PromptHistory[] = [];
    private preferencesPath: string;
    private historyPath: string;

    constructor(context: vscode.ExtensionContext) {
        this.context = context;
        this.preferencesPath = path.join(context.globalStorageUri?.fsPath || context.extensionPath, 'preferences.json');
        this.historyPath = path.join(context.globalStorageUri?.fsPath || context.extensionPath, 'history.json');
        
        this.preferences = this.loadPreferences();
        this.history = this.loadHistory();
    }

    /**
     * Charge les préférences utilisateur
     */
    private loadPreferences(): UserPreferences {
        try {
            if (fs.existsSync(this.preferencesPath)) {
                const data = fs.readFileSync(this.preferencesPath, 'utf8');
                return { ...this.getDefaultPreferences(), ...JSON.parse(data) };
            }
        } catch (error) {
            console.error('Erreur lors du chargement des préférences:', error);
        }
        
        return this.getDefaultPreferences();
    }

    /**
     * Sauvegarde les préférences utilisateur
     */
    private savePreferences(): void {
        try {
            const dir = path.dirname(this.preferencesPath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
            fs.writeFileSync(this.preferencesPath, JSON.stringify(this.preferences, null, 2));
        } catch (error) {
            console.error('Erreur lors de la sauvegarde des préférences:', error);
        }
    }

    /**
     * Charge l'historique des prompts
     */
    private loadHistory(): PromptHistory[] {
        try {
            if (fs.existsSync(this.historyPath)) {
                const data = fs.readFileSync(this.historyPath, 'utf8');
                const parsed = JSON.parse(data);
                return parsed.map((item: any) => ({
                    ...item,
                    timestamp: new Date(item.timestamp)
                }));
            }
        } catch (error) {
            console.error('Erreur lors du chargement de l\'historique:', error);
        }
        
        return [];
    }

    /**
     * Sauvegarde l'historique des prompts
     */
    private saveHistory(): void {
        try {
            const dir = path.dirname(this.historyPath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
            
            // Garder seulement les 5 derniers
            const limitedHistory = this.history.slice(-5);
            fs.writeFileSync(this.historyPath, JSON.stringify(limitedHistory, null, 2));
        } catch (error) {
            console.error('Erreur lors de la sauvegarde de l\'historique:', error);
        }
    }

    /**
     * Préférences par défaut
     */
    private getDefaultPreferences(): UserPreferences {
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
     * Obtient les préférences actuelles
     */
    getPreferences(): UserPreferences {
        return { ...this.preferences };
    }

    /**
     * Met à jour les préférences
     */
    updatePreferences(updates: Partial<UserPreferences>): void {
        this.preferences = { ...this.preferences, ...updates };
        this.savePreferences();
    }

    /**
     * Bascule le thème
     */
    toggleTheme(): 'dark' | 'light' {
        const newTheme = this.preferences.theme === 'dark' ? 'light' : 'dark';
        this.updatePreferences({ theme: newTheme });
        return newTheme;
    }

    /**
     * Ajoute un template aux favoris
     */
    toggleFavorite(templateId: string): boolean {
        const favorites = [...this.preferences.favoriteTemplates];
        const index = favorites.indexOf(templateId);
        
        if (index >= 0) {
            favorites.splice(index, 1);
        } else {
            favorites.push(templateId);
        }
        
        this.updatePreferences({ favoriteTemplates: favorites });
        return index < 0; // Retourne true si ajouté, false si supprimé
    }

    /**
     * Vérifie si un template est favori
     */
    isFavorite(templateId: string): boolean {
        return this.preferences.favoriteTemplates.includes(templateId);
    }

    /**
     * Ajoute un template aux récents
     */
    addToRecent(templateId: string): void {
        const recent = [...this.preferences.recentTemplates];
        const index = recent.indexOf(templateId);
        
        // Supprimer s'il existe déjà
        if (index >= 0) {
            recent.splice(index, 1);
        }
        
        // Ajouter au début
        recent.unshift(templateId);
        
        // Garder seulement les 10 derniers
        const limitedRecent = recent.slice(0, 10);
        
        this.updatePreferences({ recentTemplates: limitedRecent });
    }

    /**
     * Sauvegarde les données d'un formulaire
     */
    saveFormData(templateId: string, formData: { [key: string]: string }): void {
        if (!this.preferences.autoSave) return;
        
        const updatedFormData = {
            ...this.preferences.formData,
            [templateId]: formData
        };
        
        this.updatePreferences({ formData: updatedFormData });
    }

    /**
     * Récupère les données sauvegardées d'un formulaire
     */
    getFormData(templateId: string): { [key: string]: string } {
        return this.preferences.formData[templateId] || {};
    }

    /**
     * Ajoute un prompt à l'historique
     */
    addToHistory(templateId: string, templateName: string, prompt: string, formData: { [key: string]: string }): void {
        // Générer un ID simple et sûr pour le HTML
        const historyId = `hist_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        
        const historyItem: PromptHistory = {
            id: historyId,
            templateId,
            templateName,
            prompt,
            formData,
            timestamp: new Date(),
            isFavorite: false
        };
        
        this.history.unshift(historyItem);
        
        // Limiter à 5 éléments maximum
        if (this.history.length > 5) {
            this.history = this.history.slice(0, 5);
        }
        
        this.saveHistory();
    }

    /**
     * Obtient l'historique des prompts
     */
    getHistory(limit?: number): PromptHistory[] {
        return limit ? this.history.slice(0, limit) : this.history;
    }

    /**
     * Bascule le favori d'un élément d'historique
     */
    toggleHistoryFavorite(historyId: string): boolean {
        const item = this.history.find(h => h.id === historyId);
        if (item) {
            item.isFavorite = !item.isFavorite;
            this.saveHistory();
            return item.isFavorite;
        }
        return false;
    }

    /**
     * Supprime un élément de l'historique
     */
    removeFromHistory(historyId: string): void {
        console.log('🗑️ Suppression historique demandée pour ID:', historyId);
        console.log('📚 Historique avant suppression:', this.history.map(h => h.id));
        
        const initialLength = this.history.length;
        this.history = this.history.filter(h => h.id !== historyId);
        const finalLength = this.history.length;
        
        console.log('📊 Suppression:', initialLength - finalLength, 'élément(s) supprimé(s)');
        console.log('📚 Historique après suppression:', this.history.map(h => h.id));
        
        this.saveHistory();
    }

    /**
     * Nettoie l'historique ancien
     */
    cleanupHistory(daysOld: number = 30): void {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - daysOld);
        
        this.history = this.history.filter(h => h.timestamp > cutoffDate || h.isFavorite);
        this.saveHistory();
    }
}
