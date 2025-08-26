// Types simplifiés pour les composants React
export interface TemplateData {
    id: string;
    name: string;
    description: string;
    fields: TemplateField[];
    isCustom?: boolean;
    category?: string;
    tags?: string[];
    useCount?: number;
}

export interface TemplateField {
    key: string;
    label: string;
    type: 'text' | 'select' | 'multiline' | 'number' | 'date' | 'checkbox' | 'radio' | 'email' | 'url';
    options?: string[];
    required?: boolean;
    defaultValue?: string;
    placeholder?: string;
    min?: number;
    max?: number;
    step?: number;
    pattern?: string;
    validationMessage?: string;
    dependsOn?: {
        field: string;
        value: string;
        operator?: '==' | '!=' | '>' | '<' | 'contains' | 'startsWith' | 'endsWith';
    };
}

export interface UserPreferences {
    theme: 'dark' | 'light' | 'auto';
    autoSave: boolean;
    showPreview: boolean;
    favoriteTemplates: string[];
    recentTemplates: string[];
    formData: { [templateId: string]: { [key: string]: string } };
}

export interface PromptHistory {
    id: string;
    templateId: string;
    templateName: string;
    prompt: string;
    formData: { [key: string]: string };
    timestamp: Date;
    isFavorite?: boolean;
}
