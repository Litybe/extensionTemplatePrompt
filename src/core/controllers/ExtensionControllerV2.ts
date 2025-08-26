import * as vscode from 'vscode';
import { Injectable } from '../di/DIContainer';
import { ServiceRegistration } from '../di/ServiceRegistration';
import { SERVICE_TOKENS } from '../interfaces';
import { TemplateController } from './TemplateController';
import { CommandController } from './CommandController';
import { WebViewController } from './WebViewController';

/**
 * Refactored Extension Controller that orchestrates specialized controllers
 * Follows Single Responsibility Principle and Dependency Inversion Principle
 */
@Injectable('ExtensionControllerV2')
export class ExtensionControllerV2 {
    private templateController: TemplateController;
    private commandController: CommandController;
    private webViewController: WebViewController;

    constructor(private readonly context: vscode.ExtensionContext) {
        // Register all services in DI container
        ServiceRegistration.registerServices(context);
        
        // Register specialized controllers
        this.registerControllers();
        
        // Resolve controllers from DI container
        this.templateController = ServiceRegistration.getService<TemplateController>('TemplateController');
        this.commandController = ServiceRegistration.getService<CommandController>('CommandController');
        this.webViewController = ServiceRegistration.getService<WebViewController>('WebViewController');
        
        // Initialize the extension
        this.initialize();
    }

    /**
     * Initialize the extension
     */
    private initialize(): void {
        try {
            // Register all VSCode commands
            this.commandController.registerCommands(this.context);
            
            console.log('ExtensionControllerV2 initialized successfully');
            console.log('Available commands:', this.commandController.getRegisteredCommands());
            
        } catch (error) {
            console.error('Error initializing ExtensionControllerV2:', error);
            vscode.window.showErrorMessage(`Erreur lors de l'initialisation de l'extension: ${error}`);
        }
    }

    /**
     * Register specialized controllers in DI container
     */
    private registerControllers(): void {
        // Register controllers with their dependencies
        ServiceRegistration.registerAdditionalService(
            'TemplateController',
            TemplateController,
            [SERVICE_TOKENS.GeneratePromptUseCase, SERVICE_TOKENS.ManageTemplatesUseCase]
        );

        ServiceRegistration.registerAdditionalService(
            'WebViewController',
            WebViewController,
            [
                'VSCodeContext',
                SERVICE_TOKENS.IUserPreferencesService,
                'TemplateController',
                SERVICE_TOKENS.ManageTemplatesUseCase
            ]
        );

        ServiceRegistration.registerAdditionalService(
            'CommandController',
            CommandController,
            ['TemplateController', 'WebViewController']
        );
    }

    /**
     * Get template controller instance
     */
    getTemplateController(): TemplateController {
        return this.templateController;
    }

    /**
     * Get command controller instance
     */
    getCommandController(): CommandController {
        return this.commandController;
    }

    /**
     * Get web view controller instance
     */
    getWebViewController(): WebViewController {
        return this.webViewController;
    }

    /**
     * Show home page (main entry point)
     */
    async showHomePage(): Promise<void> {
        await this.webViewController.showHomePage();
    }

    /**
     * Show template form for specific template
     */
    async showTemplateForm(templateId: string): Promise<void> {
        const result = await this.templateController.handleTemplateSelection(templateId);
        if (result.isSuccess) {
            await this.webViewController.showTemplateForm(result.value);
        }
    }

    /**
     * Reload templates and refresh UI
     */
    async reloadTemplates(): Promise<void> {
        try {
            // Templates will be reloaded automatically by repository on next access
            await this.webViewController.refreshActiveWebViews();
            vscode.window.showInformationMessage('Templates rechargés avec succès !');
        } catch (error) {
            console.error('Error reloading templates:', error);
            vscode.window.showErrorMessage(`Erreur lors du rechargement: ${error}`);
        }
    }

    /**
     * Handle extension deactivation
     */
    dispose(): void {
        try {
            // Dispose all webviews
            this.webViewController.disposeAll();
            
            console.log('ExtensionControllerV2 disposed successfully');
        } catch (error) {
            console.error('Error disposing ExtensionControllerV2:', error);
        }
    }

    /**
     * Get extension health status
     */
    getHealthStatus(): ExtensionHealthStatus {
        try {
            const serviceTokens = ServiceRegistration.getService<any>('DIContainer').getRegisteredTokens();
            
            return {
                isHealthy: true,
                servicesCount: serviceTokens.length,
                registeredServices: serviceTokens,
                registeredCommands: this.commandController.getRegisteredCommands(),
                lastCheck: new Date()
            };
        } catch (error) {
            return {
                isHealthy: false,
                servicesCount: 0,
                registeredServices: [],
                registeredCommands: [],
                lastCheck: new Date(),
                error: String(error)
            };
        }
    }

    /**
     * Run diagnostics
     */
    async runDiagnostics(): Promise<DiagnosticsResult> {
        const results: DiagnosticsResult = {
            timestamp: new Date(),
            checks: []
        };

        try {
            // Check services registration
            const healthStatus = this.getHealthStatus();
            results.checks.push({
                name: 'Services Registration',
                passed: healthStatus.isHealthy,
                message: healthStatus.isHealthy 
                    ? `${healthStatus.servicesCount} services registered`
                    : healthStatus.error || 'Services registration failed'
            });

            // Check templates loading
            try {
                const templates = await this.templateController.getAllTemplates();
                results.checks.push({
                    name: 'Templates Loading',
                    passed: templates.length > 0,
                    message: `${templates.length} templates loaded`
                });
            } catch (error) {
                results.checks.push({
                    name: 'Templates Loading',
                    passed: false,
                    message: `Error loading templates: ${error}`
                });
            }

            // Check user preferences
            try {
                const userPrefs = ServiceRegistration.getService<any>(SERVICE_TOKENS.IUserPreferencesService);
                const prefs = userPrefs.getPreferences();
                results.checks.push({
                    name: 'User Preferences',
                    passed: prefs !== null,
                    message: 'User preferences accessible'
                });
            } catch (error) {
                results.checks.push({
                    name: 'User Preferences',
                    passed: false,
                    message: `Error accessing preferences: ${error}`
                });
            }

            // Summary
            const passedChecks = results.checks.filter(c => c.passed).length;
            const totalChecks = results.checks.length;
            results.summary = {
                passed: passedChecks,
                total: totalChecks,
                success: passedChecks === totalChecks
            };

        } catch (error) {
            results.checks.push({
                name: 'Diagnostics Runner',
                passed: false,
                message: `Error running diagnostics: ${error}`
            });
        }

        return results;
    }
}

/**
 * Health status interface
 */
export interface ExtensionHealthStatus {
    isHealthy: boolean;
    servicesCount: number;
    registeredServices: string[];
    registeredCommands: string[];
    lastCheck: Date;
    error?: string;
}

/**
 * Diagnostics result interface
 */
export interface DiagnosticsResult {
    timestamp: Date;
    checks: DiagnosticCheck[];
    summary?: {
        passed: number;
        total: number;
        success: boolean;
    };
}

export interface DiagnosticCheck {
    name: string;
    passed: boolean;
    message: string;
}
