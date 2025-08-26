export interface WebViewMessage {
    command: string;
    [key: string]: any;
}

export interface TemplateFormData {
    [key: string]: string;
}

export interface TemplateSelectionMessage extends WebViewMessage {
    command: 'selectTemplate';
    templateId: string;
}

export interface LoadCustomTemplateMessage extends WebViewMessage {
    command: 'loadCustomTemplate';
    yamlContent: string;
    fileName: string;
}

export interface DeleteTemplateMessage extends WebViewMessage {
    command: 'deleteTemplate';
    templateId: string;
}

export interface SubmitFormMessage extends WebViewMessage {
    command: 'submitForm';
    formData: TemplateFormData;
}

export interface SendToAIMessage extends WebViewMessage {
    command: 'sendToAI';
    formData: TemplateFormData;
}

export interface GoBackMessage extends WebViewMessage {
    command: 'goBack';
}

export interface PreviewUpdateMessage extends WebViewMessage {
    command: 'previewUpdate';
    formData: TemplateFormData;
}

export interface ToggleFavoriteMessage extends WebViewMessage {
    command: 'toggleFavorite';
    templateId: string;
}

export interface SearchTemplatesMessage extends WebViewMessage {
    command: 'searchTemplates';
    query: string;
    filters: {
        category?: string;
        tags?: string[];
        onlyFavorites?: boolean;
    };
}

export interface ToggleThemeMessage extends WebViewMessage {
    command: 'toggleTheme';
}

export interface SaveFormDataMessage extends WebViewMessage {
    command: 'saveFormData';
    templateId: string;
    formData: TemplateFormData;
}

export interface DeleteHistoryItemMessage extends WebViewMessage {
    command: 'deleteHistoryItem';
    historyId: string;
}
