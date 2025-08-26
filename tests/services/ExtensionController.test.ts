import { ExtensionController } from '../../src/core/services/extensionController';
import { TemplateService } from '../../src/core/services/templateService';
import { UserPreferencesService } from '../../src/core/services/userPreferencesService';
import * as vscode from 'vscode';

// Mock dependencies
jest.mock('../../src/core/services/templateService');
jest.mock('../../src/core/services/userPreferencesService');
jest.mock('../../src/ui/webviews/reactHomeWebView');
jest.mock('../../src/ui/webviews/reactFormWebView');

const mockTemplate = {
  id: 'test-template',
  name: 'Test Template',
  description: 'A test template',
  fields: [
    {
      key: 'name',
      label: 'Name',
      type: 'text' as const,
      required: true,
    },
  ],
  promptTemplate: 'Hello {{name}}',
};

describe('ExtensionController', () => {
  let extensionController: ExtensionController;
  let mockContext: vscode.ExtensionContext;
  let mockTemplateService: jest.Mocked<TemplateService>;
  let mockUserPreferencesService: jest.Mocked<UserPreferencesService>;

  beforeEach(() => {
    mockContext = {
      subscriptions: [],
      extensionPath: '/mock/extension/path',
      globalStorageUri: { fsPath: '/mock/storage' },
    } as any;

    // Mock TemplateService
    mockTemplateService = {
      getAllTemplates: jest.fn().mockReturnValue([mockTemplate]),
      getTemplateById: jest.fn().mockReturnValue(mockTemplate),
      validateFormData: jest.fn().mockReturnValue({ isValid: true, errors: [] }),
      generatePrompt: jest.fn().mockReturnValue('Hello John'),
      loadTemplateFromContent: jest.fn().mockReturnValue(mockTemplate),
      saveCustomTemplate: jest.fn().mockReturnValue(true),
      deleteCustomTemplate: jest.fn().mockReturnValue(true),
      getCustomTemplatesPath: jest.fn().mockReturnValue('/mock/path'),
      loadTemplates: jest.fn(),
    } as any;

    // Mock UserPreferencesService
    mockUserPreferencesService = {
      getPreferences: jest.fn().mockReturnValue({
        theme: 'dark',
        favoriteTemplates: [],
        recentTemplates: [],
      }),
      addToRecent: jest.fn(),
      addToHistory: jest.fn(),
      toggleFavorite: jest.fn().mockReturnValue(true),
      toggleTheme: jest.fn().mockReturnValue('light'),
      removeFromHistory: jest.fn(),
      getHistory: jest.fn().mockReturnValue([]),
    } as any;

    // Mock constructors
    (TemplateService as jest.Mock).mockImplementation(() => mockTemplateService);
    (UserPreferencesService as jest.Mock).mockImplementation(() => mockUserPreferencesService);

    extensionController = new ExtensionController(mockContext);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('initialization', () => {
    it('should create template service and user preferences service', () => {
      expect(TemplateService).toHaveBeenCalledWith(mockContext);
      expect(UserPreferencesService).toHaveBeenCalledWith(mockContext);
    });

    it('should register commands', () => {
      expect(vscode.commands.registerCommand).toHaveBeenCalledWith(
        'csharpTemplates.showTemplateSelector',
        expect.any(Function)
      );
    });
  });

  describe('handleTemplateSelection', () => {
    it('should show template form when template exists', async () => {
      // Access private method for testing
      const handleTemplateSelection = (extensionController as any).handleTemplateSelection;
      
      await handleTemplateSelection.call(extensionController, 'test-template');

      expect(mockTemplateService.getTemplateById).toHaveBeenCalledWith('test-template');
    });

    it('should show error when template does not exist', async () => {
      mockTemplateService.getTemplateById.mockReturnValueOnce(undefined);
      
      const handleTemplateSelection = (extensionController as any).handleTemplateSelection;
      await handleTemplateSelection.call(extensionController, 'non-existent');

      expect(vscode.window.showErrorMessage).toHaveBeenCalledWith(
        'Template non-existent non trouvé'
      );
    });
  });

  describe('handleSubmitForm', () => {
    const formData = { name: 'John' };

    it('should validate form data before submission', async () => {
      const handleSubmitForm = (extensionController as any).handleSubmitForm;
      
      await handleSubmitForm.call(extensionController, mockTemplate, formData);

      expect(mockTemplateService.validateFormData).toHaveBeenCalledWith(mockTemplate, formData);
    });

    it('should show error message for invalid form data', async () => {
      mockTemplateService.validateFormData.mockReturnValueOnce({
        isValid: false,
        errors: ['Name is required'],
      });

      const handleSubmitForm = (extensionController as any).handleSubmitForm;
      await handleSubmitForm.call(extensionController, mockTemplate, formData);

      expect(vscode.window.showErrorMessage).toHaveBeenCalledWith(
        'Erreurs de validation:\nName is required'
      );
    });

    it('should generate prompt and open document for valid data', async () => {
      const mockDocument = { uri: 'mock-uri' };
      (vscode.workspace.openTextDocument as jest.Mock).mockResolvedValue(mockDocument);

      const handleSubmitForm = (extensionController as any).handleSubmitForm;
      await handleSubmitForm.call(extensionController, mockTemplate, formData);

      expect(mockTemplateService.generatePrompt).toHaveBeenCalledWith(mockTemplate, formData);
      expect(vscode.workspace.openTextDocument).toHaveBeenCalledWith({
        content: 'Hello John',
        language: 'markdown',
      });
      expect(vscode.window.showTextDocument).toHaveBeenCalledWith(mockDocument);
      expect(vscode.env.clipboard.writeText).toHaveBeenCalledWith('Hello John');
    });

    it('should add template to recent and history', async () => {
      const mockDocument = { uri: 'mock-uri' };
      (vscode.workspace.openTextDocument as jest.Mock).mockResolvedValue(mockDocument);

      const handleSubmitForm = (extensionController as any).handleSubmitForm;
      await handleSubmitForm.call(extensionController, mockTemplate, formData);

      expect(mockUserPreferencesService.addToRecent).toHaveBeenCalledWith('test-template');
      expect(mockUserPreferencesService.addToHistory).toHaveBeenCalledWith(
        'test-template',
        'Test Template',
        'Hello John',
        formData
      );
    });
  });

  describe('handlePreviewUpdate', () => {
    const formData = { name: 'John' };

    it('should generate preview and update webview', async () => {
      const mockFormWebView = {
        updatePreview: jest.fn(),
      };
      (extensionController as any).formWebView = mockFormWebView;

      const handlePreviewUpdate = (extensionController as any).handlePreviewUpdate;
      await handlePreviewUpdate.call(extensionController, mockTemplate, formData);

      expect(mockTemplateService.generatePrompt).toHaveBeenCalledWith(mockTemplate, formData);
      expect(mockFormWebView.updatePreview).toHaveBeenCalledWith('Hello John');
    });

    it('should handle errors gracefully', async () => {
      mockTemplateService.generatePrompt.mockImplementationOnce(() => {
        throw new Error('Generation failed');
      });

      const mockFormWebView = {
        updatePreview: jest.fn(),
      };
      (extensionController as any).formWebView = mockFormWebView;

      const handlePreviewUpdate = (extensionController as any).handlePreviewUpdate;
      await handlePreviewUpdate.call(extensionController, mockTemplate, formData);

      expect(mockFormWebView.updatePreview).toHaveBeenCalledWith(
        'Erreur lors de la génération de la prévisualisation'
      );
    });
  });

  describe('handleToggleFavorite', () => {
    it('should toggle favorite status', async () => {
      const handleToggleFavorite = (extensionController as any).handleToggleFavorite;
      await handleToggleFavorite.call(extensionController, 'test-template');

      expect(mockUserPreferencesService.toggleFavorite).toHaveBeenCalledWith('test-template');
      expect(vscode.window.showInformationMessage).toHaveBeenCalledWith(
        '⭐ "Test Template" ajouté aux favoris'
      );
    });

    it('should show removed from favorites message', async () => {
      mockUserPreferencesService.toggleFavorite.mockReturnValueOnce(false);

      const handleToggleFavorite = (extensionController as any).handleToggleFavorite;
      await handleToggleFavorite.call(extensionController, 'test-template');

      expect(vscode.window.showInformationMessage).toHaveBeenCalledWith(
        '💫 "Test Template" retiré des favoris'
      );
    });
  });

  describe('handleLoadCustomTemplate', () => {
    it('should load and save custom template', async () => {
      const yamlContent = 'name: Custom Template';
      const fileName = 'custom.yaml';

      const handleLoadCustomTemplate = (extensionController as any).handleLoadCustomTemplate;
      await handleLoadCustomTemplate.call(extensionController, yamlContent, fileName);

      expect(mockTemplateService.loadTemplateFromContent).toHaveBeenCalledWith(yamlContent, fileName);
      expect(mockTemplateService.saveCustomTemplate).toHaveBeenCalledWith(mockTemplate);
      expect(vscode.window.showInformationMessage).toHaveBeenCalledWith(
        'Template "Test Template" chargé avec succès !'
      );
    });

    it('should handle loading errors', async () => {
      mockTemplateService.loadTemplateFromContent.mockReturnValueOnce(null);

      const handleLoadCustomTemplate = (extensionController as any).handleLoadCustomTemplate;
      await handleLoadCustomTemplate.call(extensionController, 'invalid yaml', 'test.yaml');

      expect(vscode.window.showErrorMessage).toHaveBeenCalledWith(
        'Erreur lors du parsing du template YAML'
      );
    });
  });
});
