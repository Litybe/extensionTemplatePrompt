import * as vscode from 'vscode';
import { DIContainer, container } from './DIContainer';
import { SERVICE_TOKENS } from '../interfaces';

// Interfaces
import { ITemplateRepository } from '../interfaces/ITemplateRepository';
import { ITemplateValidator } from '../interfaces/ITemplateValidator';
import { IPromptGenerator } from '../interfaces/IPromptGenerator';
import { IPromptFormatter } from '../interfaces/IPromptFormatter';
import { IUserPreferencesService } from '../interfaces/IUserPreferencesService';

// Implementations
import { FileTemplateRepository } from '../repositories/FileTemplateRepository';
import { TemplateValidationService } from '../services/TemplateValidationService';
import { PromptGenerationService } from '../services/PromptGenerationService';
import { JSONPromptFormatter } from '../services/JSONPromptFormatter';
import { UserPreferencesServiceImpl } from '../services/UserPreferencesServiceImpl';
import { TemplateManagementService } from '../services/TemplateManagementService';

// Use Cases
import { GeneratePromptUseCase } from '../usecases/GeneratePromptUseCase';
import { ManageTemplatesUseCase } from '../usecases/ManageTemplatesUseCase';

/**
 * Service registration for dependency injection
 */
export class ServiceRegistration {
    
    /**
     * Register all services in the DI container
     */
    static registerServices(context: vscode.ExtensionContext): void {
        const diContainer = DIContainer.getInstance();
        
        // Clear existing registrations (useful for testing)
        diContainer.clear();

        // Register VSCode context as singleton
        diContainer.registerSingleton('VSCodeContext', context);

        // Register core infrastructure services
        diContainer.register(
            SERVICE_TOKENS.ITemplateRepository,
            FileTemplateRepository,
            ['VSCodeContext']
        );

        diContainer.register(
            SERVICE_TOKENS.ITemplateValidator,
            TemplateValidationService,
            []
        );

        diContainer.register(
            SERVICE_TOKENS.IPromptFormatter,
            JSONPromptFormatter,
            []
        );

        diContainer.register(
            SERVICE_TOKENS.IPromptGenerator,
            PromptGenerationService,
            [SERVICE_TOKENS.IPromptFormatter]
        );

        diContainer.register(
            SERVICE_TOKENS.IUserPreferencesService,
            UserPreferencesServiceImpl,
            ['VSCodeContext']
        );

        // Register application services
        diContainer.register(
            SERVICE_TOKENS.TemplateManagementService,
            TemplateManagementService,
            [SERVICE_TOKENS.ITemplateRepository]
        );

        // Register use cases
        diContainer.register(
            SERVICE_TOKENS.GeneratePromptUseCase,
            GeneratePromptUseCase,
            [
                SERVICE_TOKENS.ITemplateRepository,
                SERVICE_TOKENS.ITemplateValidator,
                SERVICE_TOKENS.IPromptGenerator,
                SERVICE_TOKENS.IUserPreferencesService
            ]
        );

        diContainer.register(
            SERVICE_TOKENS.ManageTemplatesUseCase,
            ManageTemplatesUseCase,
            [
                SERVICE_TOKENS.ITemplateRepository,
                SERVICE_TOKENS.IUserPreferencesService
            ]
        );

        console.log('Services registered successfully');
        console.log('Registered services:', diContainer.getRegisteredTokens());
    }

    /**
     * Get service instance by token
     */
    static getService<T>(token: string): T {
        return container.resolve<T>(token);
    }

    /**
     * Check if service is registered
     */
    static isServiceRegistered(token: string): boolean {
        return container.isRegistered(token);
    }

    /**
     * Register additional service (useful for extending functionality)
     */
    static registerAdditionalService<T>(
        token: string, 
        constructor: new (...args: any[]) => T, 
        dependencies: string[] = []
    ): void {
        container.register(token, constructor, dependencies);
    }

    /**
     * Register singleton service
     */
    static registerSingleton<T>(token: string, instance: T): void {
        container.registerSingleton(token, instance);
    }

    /**
     * Register factory service
     */
    static registerFactory<T>(
        token: string, 
        factory: (...args: any[]) => T, 
        dependencies: string[] = []
    ): void {
        container.registerFactory(token, factory, dependencies);
    }
}

/**
 * Helper functions for common service access
 */
export const Services = {
    getTemplateRepository(): ITemplateRepository {
        return ServiceRegistration.getService<ITemplateRepository>(SERVICE_TOKENS.ITemplateRepository);
    },

    getTemplateValidator(): ITemplateValidator {
        return ServiceRegistration.getService<ITemplateValidator>(SERVICE_TOKENS.ITemplateValidator);
    },

    getPromptGenerator(): IPromptGenerator {
        return ServiceRegistration.getService<IPromptGenerator>(SERVICE_TOKENS.IPromptGenerator);
    },

    getUserPreferencesService(): IUserPreferencesService {
        return ServiceRegistration.getService<IUserPreferencesService>(SERVICE_TOKENS.IUserPreferencesService);
    },

    getTemplateManagementService(): TemplateManagementService {
        return ServiceRegistration.getService<TemplateManagementService>(SERVICE_TOKENS.TemplateManagementService);
    },

    getGeneratePromptUseCase(): GeneratePromptUseCase {
        return ServiceRegistration.getService<GeneratePromptUseCase>(SERVICE_TOKENS.GeneratePromptUseCase);
    },

    getManageTemplatesUseCase(): ManageTemplatesUseCase {
        return ServiceRegistration.getService<ManageTemplatesUseCase>(SERVICE_TOKENS.ManageTemplatesUseCase);
    }
};
