import * as vscode from 'vscode';

/**
 * Dependency injection container
 */
export class DIContainer {
    private static instance: DIContainer;
    private dependencies = new Map<string, any>();
    private singletons = new Map<string, any>();
    private constructors = new Map<string, new (...args: any[]) => any>();

    private constructor() {}

    /**
     * Get singleton instance
     */
    static getInstance(): DIContainer {
        if (!DIContainer.instance) {
            DIContainer.instance = new DIContainer();
        }
        return DIContainer.instance;
    }

    /**
     * Register a service constructor
     */
    register<T>(token: string, constructor: new (...args: any[]) => T, dependencies: string[] = []): void {
        this.constructors.set(token, constructor);
        this.dependencies.set(token, dependencies);
    }

    /**
     * Register a singleton instance
     */
    registerSingleton<T>(token: string, instance: T): void {
        this.singletons.set(token, instance);
    }

    /**
     * Register a factory function
     */
    registerFactory<T>(token: string, factory: (...args: any[]) => T, dependencies: string[] = []): void {
        // Mark factory functions with a special property
        (factory as any).isFactory = true;
        this.constructors.set(token, factory as any);
        this.dependencies.set(token, dependencies);
    }

    /**
     * Resolve a service by token
     */
    resolve<T>(token: string): T {
        // Check if singleton exists
        if (this.singletons.has(token)) {
            return this.singletons.get(token) as T;
        }

        // Get constructor and dependencies
        const constructor = this.constructors.get(token);
        if (!constructor) {
            throw new Error(`Service ${token} not registered`);
        }

        const dependencyTokens = this.dependencies.get(token) || [];
        
        // Resolve dependencies recursively
        const resolvedDependencies = dependencyTokens.map((depToken: string) => this.resolve(depToken));

        // Create instance (check if it's a factory function)
        let instance: T;
        if ((constructor as any).isFactory) {
            // Call factory function
            instance = (constructor as unknown as (...args: any[]) => T)(...resolvedDependencies);
        } else {
            // Use constructor
            instance = new constructor(...resolvedDependencies) as T;
        }
        
        // Store as singleton for future use
        this.singletons.set(token, instance);
        
        return instance;
    }

    /**
     * Check if service is registered
     */
    isRegistered(token: string): boolean {
        return this.constructors.has(token) || this.singletons.has(token);
    }

    /**
     * Clear all registrations (useful for testing)
     */
    clear(): void {
        this.dependencies.clear();
        this.singletons.clear();
        this.constructors.clear();
    }

    /**
     * Get all registered service tokens
     */
    getRegisteredTokens(): string[] {
        return [...new Set([...this.constructors.keys(), ...this.singletons.keys()])];
    }
}

/**
 * Decorator for injectable services (simplified version)
 */
export function Injectable(token?: string) {
    return function <T extends { new (...args: any[]): {} }>(constructor: T) {
        // Simple decorator that just marks the class - registration is done manually
        return constructor;
    };
}

/**
 * Decorator for injecting dependencies (simplified version)
 */
export function Inject(token: string) {
    return function (target: any, propertyKey: string | symbol | undefined, parameterIndex: number) {
        // Simple decorator that just marks the parameter - dependency resolution is done manually
    };
}

/**
 * Global container instance
 */
export const container = DIContainer.getInstance();
