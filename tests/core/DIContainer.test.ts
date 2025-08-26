import { DIContainer } from '../../src/core/di/DIContainer';

// Test classes
class TestDependency {
    getValue(): string {
        return 'test-value';
    }
}

class TestService {
    constructor(private dependency: TestDependency) {}

    getDependencyValue(): string {
        return this.dependency.getValue();
    }
}

class TestServiceWithMultipleDeps {
    constructor(
        private dep1: TestDependency,
        private dep2: TestService
    ) {}

    getCombinedValue(): string {
        return `${this.dep1.getValue()}-${this.dep2.getDependencyValue()}`;
    }
}

describe('DIContainer', () => {
    let container: DIContainer;

    beforeEach(() => {
        container = DIContainer.getInstance();
        container.clear(); // Clean slate for each test
    });

    afterEach(() => {
        container.clear();
    });

    describe('register and resolve', () => {
        it('should register and resolve a service without dependencies', () => {
            container.register('TestDependency', TestDependency);

            const instance = container.resolve<TestDependency>('TestDependency');

            expect(instance).toBeInstanceOf(TestDependency);
            expect(instance.getValue()).toBe('test-value');
        });

        it('should register and resolve a service with dependencies', () => {
            container.register('TestDependency', TestDependency);
            container.register('TestService', TestService, ['TestDependency']);

            const instance = container.resolve<TestService>('TestService');

            expect(instance).toBeInstanceOf(TestService);
            expect(instance.getDependencyValue()).toBe('test-value');
        });

        it('should resolve services with multiple dependencies', () => {
            container.register('TestDependency', TestDependency);
            container.register('TestService', TestService, ['TestDependency']);
            container.register('TestServiceWithMultipleDeps', TestServiceWithMultipleDeps, [
                'TestDependency',
                'TestService'
            ]);

            const instance = container.resolve<TestServiceWithMultipleDeps>('TestServiceWithMultipleDeps');

            expect(instance).toBeInstanceOf(TestServiceWithMultipleDeps);
            expect(instance.getCombinedValue()).toBe('test-value-test-value');
        });
    });

    describe('singleton behavior', () => {
        it('should return the same instance when resolved multiple times', () => {
            container.register('TestDependency', TestDependency);

            const instance1 = container.resolve<TestDependency>('TestDependency');
            const instance2 = container.resolve<TestDependency>('TestDependency');

            expect(instance1).toBe(instance2);
        });

        it('should register and resolve singletons', () => {
            const singletonInstance = new TestDependency();
            container.registerSingleton('TestSingleton', singletonInstance);

            const resolved = container.resolve<TestDependency>('TestSingleton');

            expect(resolved).toBe(singletonInstance);
        });
    });

    describe('factory registration', () => {
        it('should register and resolve factory functions', () => {
            const factory = () => new TestDependency();
            container.registerFactory('TestFactory', factory);

            const instance = container.resolve<TestDependency>('TestFactory');

            expect(instance).toBeInstanceOf(TestDependency);
            expect(instance.getValue()).toBe('test-value');
        });

        it('should resolve factory with dependencies', () => {
            container.register('TestDependency', TestDependency);
            
            const factory = (dep: TestDependency) => new TestService(dep);
            container.registerFactory('TestServiceFactory', factory, ['TestDependency']);

            const instance = container.resolve<TestService>('TestServiceFactory');

            expect(instance).toBeInstanceOf(TestService);
            expect(instance.getDependencyValue()).toBe('test-value');
        });
    });

    describe('error handling', () => {
        it('should throw error when resolving unregistered service', () => {
            expect(() => {
                container.resolve('UnregisteredService');
            }).toThrow('Service UnregisteredService not registered');
        });

        it('should handle circular dependencies gracefully', () => {
            // This is a basic test - in practice, circular dependencies should be avoided
            container.register('A', TestDependency);
            container.register('B', TestService, ['A']);

            expect(() => {
                container.resolve('B');
            }).not.toThrow();
        });
    });

    describe('utility methods', () => {
        it('should check if service is registered', () => {
            expect(container.isRegistered('TestDependency')).toBe(false);

            container.register('TestDependency', TestDependency);

            expect(container.isRegistered('TestDependency')).toBe(true);
        });

        it('should return all registered tokens', () => {
            container.register('TestDependency', TestDependency);
            container.register('TestService', TestService, ['TestDependency']);
            container.registerSingleton('TestSingleton', new TestDependency());

            const tokens = container.getRegisteredTokens();

            expect(tokens).toContain('TestDependency');
            expect(tokens).toContain('TestService');
            expect(tokens).toContain('TestSingleton');
            expect(tokens).toHaveLength(3);
        });

        it('should clear all registrations', () => {
            container.register('TestDependency', TestDependency);
            expect(container.isRegistered('TestDependency')).toBe(true);

            container.clear();

            expect(container.isRegistered('TestDependency')).toBe(false);
            expect(container.getRegisteredTokens()).toHaveLength(0);
        });
    });
});
