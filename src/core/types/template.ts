export interface TemplateData {
    id: string;
    name: string;
    description: string;
    fields: TemplateField[];
    sections?: TemplateSection[];
    isCustom?: boolean;
    filePath?: string;
    promptTemplate?: string;
    isFavorite?: boolean;
    category?: string;
    tags?: string[];
    lastUsed?: Date;
    useCount?: number;
    version?: string;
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

export interface YamlTemplate {
    name: string;
    description: string;
    id: string;
    fields: YamlTemplateField[];
    prompt_template: string;
}

export interface YamlTemplateField {
    key: string;
    label: string;
    type: 'text' | 'select' | 'multiline';
    options?: string[];
    required?: boolean;
    placeholder?: string;
    dependsOn?: {
        field: string;
        value: string;
    };
}

export interface TemplateSection {
    name: string;
    description?: string;
    collapsible?: boolean;
    collapsed?: boolean;
    fields: string[];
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

export interface TemplateSearchCriteria {
    name?: string;
    category?: string;
    tags?: string[];
    isCustom?: boolean;
    favoriteOnly?: boolean;
    favoriteTemplateIds?: string[];
}

export interface TemplateStatistics {
    totalTemplates: number;
    defaultTemplates: number;
    customTemplates: number;
    categories: string[];
    tags: string[];
    lastUpdated: Date;
    favoriteCount?: number;
    recentCount?: number;
    historyCount?: number;
    mostUsedTemplateId?: string;
}