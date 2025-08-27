// Core interfaces for dependency inversion
export * from './ITemplateRepository';
export * from './ITemplateValidator';
export * from './IPromptGenerator';
export * from './IPromptFormatter';
export * from './IWebViewManager';
export * from './IUserPreferencesService';

/**
 * Result class for handling success/failure states
 */
export class Result<T> {
    public readonly isFailure: boolean;
    
    private constructor(
        public readonly isSuccess: boolean,
        public readonly error?: string,
        public readonly value?: T
    ) {
        this.isFailure = !isSuccess;
    }

    static ok<T>(value: T): Result<T> {
        return new Result<T>(true, undefined, value);
    }

    static fail<T>(error: string): Result<T> {
        return new Result<T>(false, error);
    }

    static combine<T>(results: Result<T>[]): Result<T[]> {
        const failures = results.filter(r => r.isFailure);
        if (failures.length > 0) {
            return Result.fail<T[]>(failures.map(f => f.error).join(', '));
        }

        const values = results.map(r => r.value!);
        return Result.ok<T[]>(values);
    }
}

/**
 * Service registration token
 */
export const SERVICE_TOKENS = {
    // Core interfaces
    ITemplateRepository: 'ITemplateRepository',
    ITemplateValidator: 'ITemplateValidator', 
    IPromptGenerator: 'IPromptGenerator',
    IPromptFormatter: 'IPromptFormatter',
    IWebViewManager: 'IWebViewManager',
    IUserPreferencesService: 'IUserPreferencesService',
    
    // Service implementations
    TemplateManagementService: 'TemplateManagementService',
    TemplateValidator: 'TemplateValidator',
    PromptGenerator: 'PromptGenerator',
    JSONPromptFormatter: 'JSONPromptFormatter',
    
    // Use Cases
    GeneratePromptUseCase: 'GeneratePromptUseCase',
    ManageTemplatesUseCase: 'ManageTemplatesUseCase',
} as const;
