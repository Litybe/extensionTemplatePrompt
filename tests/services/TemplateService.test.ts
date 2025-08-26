import { TemplateService } from '../../src/core/services/templateService';
import { TemplateData, TemplateField } from '../../src/core/types/template';
import * as vscode from 'vscode';

// Mock TemplateLoader
jest.mock('../../src/templates/loader/templateLoader', () => ({
  TemplateLoader: jest.fn().mockImplementation(() => ({
    loadAllTemplates: jest.fn(() => mockTemplates),
    loadTemplateFromContent: jest.fn(),
    saveCustomTemplate: jest.fn(() => true),
    deleteCustomTemplate: jest.fn(() => true),
    getCustomTemplatesPath: jest.fn(() => '/mock/path'),
  })),
}));

const mockTemplates: TemplateData[] = [
  {
    id: 'test-template',
    name: 'Test Template',
    description: 'A test template',
    fields: [
      {
        key: 'name',
        label: 'Name',
        type: 'text',
        required: true,
      },
      {
        key: 'email',
        label: 'Email',
        type: 'email',
        required: false,
      },
    ],
    promptTemplate: 'Hello {{name}}, your email is {{email}}',
  },
];

describe('TemplateService', () => {
  let templateService: TemplateService;
  let mockContext: vscode.ExtensionContext;

  beforeEach(() => {
    mockContext = {
      subscriptions: [],
      extensionPath: '/mock/extension/path',
    } as any;

    templateService = new TemplateService(mockContext);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getAllTemplates', () => {
    it('should return all templates with student mode field added', () => {
      const templates = templateService.getAllTemplates();

      expect(templates).toHaveLength(1);
      expect(templates[0].id).toBe('test-template');
      
      // Should add student mode field
      const studentModeField = templates[0].fields.find(f => f.key === 'studentMode');
      expect(studentModeField).toBeDefined();
      expect(studentModeField?.type).toBe('checkbox');
      expect(studentModeField?.label).toBe('🎓 Mode étudiant');
    });
  });

  describe('getTemplateById', () => {
    it('should return template by id', () => {
      const template = templateService.getTemplateById('test-template');

      expect(template).toBeDefined();
      expect(template?.id).toBe('test-template');
    });

    it('should return undefined for non-existent template', () => {
      const template = templateService.getTemplateById('non-existent');

      expect(template).toBeUndefined();
    });
  });

  describe('validateFormData', () => {
    const template = mockTemplates[0];

    it('should validate required fields', () => {
      const formData = { email: 'test@example.com' }; // missing required 'name'

      const result = templateService.validateFormData(template, formData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Name: Ce champ est obligatoire');
    });

    it('should validate email format', () => {
      const formData = { name: 'John', email: 'invalid-email' };

      const result = templateService.validateFormData(template, formData);

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Email: Adresse email invalide');
    });

    it('should return valid for correct data', () => {
      const formData = { name: 'John', email: 'john@example.com' };

      const result = templateService.validateFormData(template, formData);

      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
  });

  describe('generatePrompt', () => {
    const template = mockTemplates[0];

    it('should generate prompt with variable substitution', () => {
      const formData = { name: 'John', email: 'john@example.com' };

      const prompt = templateService.generatePrompt(template, formData);

      expect(prompt).toBe('Hello John, your email is john@example.com');
    });

    it('should add student mode instructions when enabled', () => {
      const formData = { name: 'John', email: 'john@example.com', studentMode: 'true' };

      const prompt = templateService.generatePrompt(template, formData);

      expect(prompt).toContain('🎓 **MODE ÉTUDIANT ACTIVÉ** 🎓');
      expect(prompt).toContain('Hello John, your email is john@example.com');
    });

    it('should handle templates without prompt template', () => {
      const templateWithoutPrompt = { ...template, promptTemplate: undefined };
      const formData = { name: 'John', email: 'john@example.com' };

      const prompt = templateService.generatePrompt(templateWithoutPrompt, formData);

      expect(prompt).toContain('Créer un Test Template');
      expect(prompt).toContain('Name: John');
      expect(prompt).toContain('Email: john@example.com');
    });
  });

  describe('getVisibleFields', () => {
    it('should return all fields when no dependencies', () => {
      const template = mockTemplates[0];
      const formData = {};

      const visibleFields = templateService.getVisibleFields(template, formData);

      expect(visibleFields).toHaveLength(2);
    });

    it('should filter fields based on dependencies', () => {
      const templateWithDependencies: TemplateData = {
        ...mockTemplates[0],
        fields: [
          {
            key: 'hasEmail',
            label: 'Has Email',
            type: 'checkbox',
            required: false,
          },
          {
            key: 'email',
            label: 'Email',
            type: 'email',
            required: false,
            dependsOn: {
              field: 'hasEmail',
              value: 'true',
            },
          },
        ],
      };

      // Email field should be hidden when hasEmail is false
      const formDataFalse = { hasEmail: 'false' };
      const visibleFieldsFalse = templateService.getVisibleFields(templateWithDependencies, formDataFalse);
      expect(visibleFieldsFalse).toHaveLength(1);

      // Email field should be visible when hasEmail is true
      const formDataTrue = { hasEmail: 'true' };
      const visibleFieldsTrue = templateService.getVisibleFields(templateWithDependencies, formDataTrue);
      expect(visibleFieldsTrue).toHaveLength(2);
    });
  });
});
