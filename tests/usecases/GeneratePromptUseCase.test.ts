import { GeneratePromptUseCase, GeneratePromptRequest } from '../../src/core/usecases/GeneratePromptUseCase';
import { ITemplateRepository } from '../../src/core/interfaces/ITemplateRepository';
import { ITemplateValidator } from '../../src/core/interfaces/ITemplateValidator';
import { IPromptGenerator } from '../../src/core/interfaces/IPromptGenerator';
import { IUserPreferencesService } from '../../src/core/interfaces/IUserPreferencesService';
import { TemplateData } from '../../src/core/types/template';

describe('GeneratePromptUseCase', () => {
    let useCase: GeneratePromptUseCase;
    let mockTemplateRepository: jest.Mocked<ITemplateRepository>;
    let mockTemplateValidator: jest.Mocked<ITemplateValidator>;
    let mockPromptGenerator: jest.Mocked<IPromptGenerator>;
    let mockUserPreferencesService: jest.Mocked<IUserPreferencesService>;

    const mockTemplate: TemplateData = {
        id: 'test-template',
        name: 'Test Template',
        description: 'A test template',
        fields: [
            {
                key: 'name',
                label: 'Name',
                type: 'text',
                required: true,
            }
        ]
    };

    beforeEach(() => {
        // Create mocks
        mockTemplateRepository = {
            findAll: jest.fn(),
            findById: jest.fn(),
            save: jest.fn(),
            delete: jest.fn(),
            getDefaultTemplates: jest.fn(),
            getCustomTemplates: jest.fn(),
            getCustomTemplatesPath: jest.fn(),
            loadFromContent: jest.fn(),
            reload: jest.fn(),
        } as any;

        mockTemplateValidator = {
            validate: jest.fn(),
            validateField: jest.fn(),
            getVisibleFields: jest.fn(),
        };

        mockPromptGenerator = {
            generate: jest.fn(),
            processConditionalBlocks: jest.fn(),
            addStudentModeInstructions: jest.fn(),
            generateDefault: jest.fn(),
        };

        mockUserPreferencesService = {
            getPreferences: jest.fn(),
            savePreferences: jest.fn(),
            addToRecent: jest.fn(),
            toggleFavorite: jest.fn(),
            toggleTheme: jest.fn(),
            addToHistory: jest.fn(),
            getHistory: jest.fn(),
            removeFromHistory: jest.fn(),
            clearHistory: jest.fn(),
            saveFormData: jest.fn(),
            getSavedFormData: jest.fn(),
        };

        useCase = new GeneratePromptUseCase(
            mockTemplateRepository,
            mockTemplateValidator,
            mockPromptGenerator,
            mockUserPreferencesService
        );
    });

    describe('execute', () => {
        const validRequest: GeneratePromptRequest = {
            templateId: 'test-template',
            formData: { name: 'John Doe' },
        };

        it('should successfully generate prompt', async () => {
            // Arrange
            mockTemplateRepository.findById.mockResolvedValue(mockTemplate);
            mockTemplateValidator.validate.mockReturnValue({ isValid: true, errors: [] });
            mockPromptGenerator.generate.mockReturnValue('Generated prompt for John Doe');
            mockUserPreferencesService.getPreferences.mockReturnValue({
                theme: 'dark',
                autoSave: true,
                showPreview: true,
                favoriteTemplates: [],
                recentTemplates: [],
                formData: {}
            });

            // Act
            const result = await useCase.execute(validRequest);

            // Assert
            expect(result.isSuccess).toBe(true);
            expect(result.value?.prompt).toBe('Generated prompt for John Doe');
            expect(result.value?.templateName).toBe('Test Template');
            expect(result.value?.templateId).toBe('test-template');

            // Verify service calls
            expect(mockTemplateRepository.findById).toHaveBeenCalledWith('test-template');
            expect(mockTemplateValidator.validate).toHaveBeenCalledWith(mockTemplate, validRequest.formData);
            expect(mockPromptGenerator.generate).toHaveBeenCalledWith(mockTemplate, validRequest.formData, undefined);
            expect(mockUserPreferencesService.addToRecent).toHaveBeenCalledWith('test-template');
            expect(mockUserPreferencesService.addToHistory).toHaveBeenCalled();
        });

        it('should fail when template not found', async () => {
            // Arrange
            mockTemplateRepository.findById.mockResolvedValue(null);

            // Act
            const result = await useCase.execute(validRequest);

            // Assert
            expect(result.isFailure).toBe(true);
            expect(result.error).toContain('Template with id test-template not found');
        });

        it('should fail when validation fails', async () => {
            // Arrange
            mockTemplateRepository.findById.mockResolvedValue(mockTemplate);
            mockTemplateValidator.validate.mockReturnValue({ 
                isValid: false, 
                errors: ['Name is required'] 
            });

            // Act
            const result = await useCase.execute(validRequest);

            // Assert
            expect(result.isFailure).toBe(true);
            expect(result.error).toContain('Validation failed');
            expect(result.error).toContain('Name is required');
        });

        it('should fail when generated prompt is empty', async () => {
            // Arrange
            mockTemplateRepository.findById.mockResolvedValue(mockTemplate);
            mockTemplateValidator.validate.mockReturnValue({ isValid: true, errors: [] });
            mockPromptGenerator.generate.mockReturnValue('');

            // Act
            const result = await useCase.execute(validRequest);

            // Assert
            expect(result.isFailure).toBe(true);
            expect(result.error).toBe('Generated prompt is empty');
        });

        it('should not save to history when saveToHistory is false', async () => {
            // Arrange
            mockTemplateRepository.findById.mockResolvedValue(mockTemplate);
            mockTemplateValidator.validate.mockReturnValue({ isValid: true, errors: [] });
            mockPromptGenerator.generate.mockReturnValue('Generated prompt');
            mockUserPreferencesService.getPreferences.mockReturnValue({
                theme: 'dark',
                autoSave: false,
                showPreview: true,
                favoriteTemplates: [],
                recentTemplates: [],
                formData: {}
            });

            const requestNoHistory = { ...validRequest, saveToHistory: false };

            // Act
            const result = await useCase.execute(requestNoHistory);

            // Assert
            expect(result.isSuccess).toBe(true);
            expect(mockUserPreferencesService.addToHistory).not.toHaveBeenCalled();
        });

        it('should save form data when autoSave is enabled', async () => {
            // Arrange
            mockTemplateRepository.findById.mockResolvedValue(mockTemplate);
            mockTemplateValidator.validate.mockReturnValue({ isValid: true, errors: [] });
            mockPromptGenerator.generate.mockReturnValue('Generated prompt');
            mockUserPreferencesService.getPreferences.mockReturnValue({
                theme: 'dark',
                autoSave: true,
                showPreview: true,
                favoriteTemplates: [],
                recentTemplates: [],
                formData: {}
            });

            // Act
            await useCase.execute(validRequest);

            // Assert
            expect(mockUserPreferencesService.saveFormData).toHaveBeenCalledWith(
                'test-template',
                validRequest.formData
            );
        });
    });

    describe('preview', () => {
        it('should generate preview without validation', async () => {
            // Arrange
            mockTemplateRepository.findById.mockResolvedValue(mockTemplate);
            mockPromptGenerator.generate.mockReturnValue('Preview prompt');

            const previewRequest = {
                templateId: 'test-template',
                formData: { name: 'John' }
            };

            // Act
            const result = await useCase.preview(previewRequest);

            // Assert
            expect(result.isSuccess).toBe(true);
            expect(result.value).toBe('Preview prompt');
            expect(mockTemplateValidator.validate).not.toHaveBeenCalled();
            expect(mockUserPreferencesService.addToHistory).not.toHaveBeenCalled();
        });

        it('should fail when template not found for preview', async () => {
            // Arrange
            mockTemplateRepository.findById.mockResolvedValue(null);

            const previewRequest = {
                templateId: 'non-existent',
                formData: { name: 'John' }
            };

            // Act
            const result = await useCase.preview(previewRequest);

            // Assert
            expect(result.isFailure).toBe(true);
            expect(result.error).toContain('Template with id non-existent not found');
        });
    });

    describe('validateOnly', () => {
        it('should validate form data only', async () => {
            // Arrange
            mockTemplateRepository.findById.mockResolvedValue(mockTemplate);
            mockTemplateValidator.validate.mockReturnValue({ 
                isValid: false, 
                errors: ['Name is required'] 
            });
            mockTemplateValidator.getVisibleFields.mockReturnValue(mockTemplate.fields);

            const validateRequest = {
                templateId: 'test-template',
                formData: { name: '' }
            };

            // Act
            const result = await useCase.validateOnly(validateRequest);

            // Assert
            expect(result.isSuccess).toBe(true);
            expect(result.value?.isValid).toBe(false);
            expect(result.value?.errors).toEqual(['Name is required']);
            expect(result.value?.visibleFields).toEqual(['name']);
            expect(result.value?.completionPercentage).toBe(0);
        });

        it('should calculate completion percentage correctly', async () => {
            // Arrange
            mockTemplateRepository.findById.mockResolvedValue(mockTemplate);
            mockTemplateValidator.validate.mockReturnValue({ isValid: true, errors: [] });
            mockTemplateValidator.getVisibleFields.mockReturnValue(mockTemplate.fields);

            const validateRequest = {
                templateId: 'test-template',
                formData: { name: 'John' }
            };

            // Act
            const result = await useCase.validateOnly(validateRequest);

            // Assert
            expect(result.isSuccess).toBe(true);
            expect(result.value?.completionPercentage).toBe(100);
        });
    });

    describe('error handling', () => {
        it('should handle repository errors gracefully', async () => {
            // Arrange
            mockTemplateRepository.findById.mockRejectedValue(new Error('Database error'));

            // Act
            const result = await useCase.execute({
                templateId: 'test-template',
                formData: { name: 'John' }
            });

            // Assert
            expect(result.isFailure).toBe(true);
            expect(result.error).toContain('Failed to generate prompt');
        });

        it('should handle generator errors gracefully', async () => {
            // Arrange
            mockTemplateRepository.findById.mockResolvedValue(mockTemplate);
            mockTemplateValidator.validate.mockReturnValue({ isValid: true, errors: [] });
            mockPromptGenerator.generate.mockImplementation(() => {
                throw new Error('Generation error');
            });

            // Act
            const result = await useCase.execute({
                templateId: 'test-template',
                formData: { name: 'John' }
            });

            // Assert
            expect(result.isFailure).toBe(true);
            expect(result.error).toContain('Failed to generate prompt');
        });
    });
});
