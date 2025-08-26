import { UserPreferences, PromptHistory } from '../types/template';

/**
 * Interface for user preferences management
 */
export interface IUserPreferencesService {
    /**
     * Get user preferences
     */
    getPreferences(): UserPreferences;

    /**
     * Save user preferences
     */
    savePreferences(preferences: UserPreferences): void;

    /**
     * Add template to recent
     */
    addToRecent(templateId: string): void;

    /**
     * Toggle template favorite status
     */
    toggleFavorite(templateId: string): boolean;

    /**
     * Toggle theme
     */
    toggleTheme(): 'dark' | 'light';

    /**
     * Add to history
     */
    addToHistory(templateId: string, templateName: string, prompt: string, formData: { [key: string]: string }): void;

    /**
     * Get history
     */
    getHistory(limit?: number): PromptHistory[];

    /**
     * Remove from history
     */
    removeFromHistory(historyId: string): void;

    /**
     * Clear history
     */
    clearHistory(): void;

    /**
     * Save form data
     */
    saveFormData(templateId: string, formData: { [key: string]: string }): void;

    /**
     * Get saved form data
     */
    getSavedFormData(templateId: string): { [key: string]: string } | null;
}
