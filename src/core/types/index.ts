export * from './template';
export * from './webview';

/**
 * Enumération des formats de prompt disponibles
 */
export enum PromptFormat {
    NORMAL = 'normal',
    JSON = 'json'
}

/**
 * Options de génération avec format
 */
export interface PromptGenerationRequest {
    templateId: string;
    formData: { [key: string]: string };
    format?: PromptFormat;
    saveToHistory?: boolean;
}
