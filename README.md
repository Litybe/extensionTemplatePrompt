# 🔧 C# Templates VS Code Extension

Une extension VS Code avancée pour générer des templates C# avec une interface moderne React, prévisualisation temps réel, favoris, recherche et intégration IA Cursor.

## ✨ Fonctionnalités

- 📝 **Génération de templates C# interactifs** - Créez rapidement des contrôleurs, repositories, use cases
- 🎯 **Interface React moderne** - UI intuitive avec validation de formulaire en temps réel
- 👀 **Prévisualisation en direct** - Visualisez le code généré avant de l'insérer
- ⭐ **Système de favoris** - Marquez vos templates les plus utilisés
- 📚 **Historique intelligent** - Accès rapide aux derniers prompts générés
- 🔍 **Recherche et filtres** - Trouvez facilement le template dont vous avez besoin
- 📦 **Templates extensibles** - Système YAML flexible pour créer vos propres templates
- 🎨 **Support multi-types** - Text, select, textarea, checkbox, radio, email, URL, etc.

## 🚀 Installation

1. Téléchargez l'extension depuis la [GitHub Release](https://github.com/Litybe/extensionTemplatePrompt/releases)
2. Installez le fichier `.vsix` dans VS Code :
   ```
   Ctrl+Shift+P → Extensions: Install from VSIX...
   ```

## 📖 Utilisation

### Démarrage rapide
1. Ouvrez VS Code
2. Appuyez sur `Ctrl+Shift+Alt+T` ou tapez "C# Template Generator" dans la palette de commandes
3. Choisissez un template dans la liste
4. Remplissez le formulaire
5. Prévisualisez le résultat
6. Cliquez sur "Générer le prompt"

### Raccourcis clavier
- `Ctrl+Shift+Alt+T` - Ouvrir le sélecteur de templates
- `Ctrl+Shift+Alt+U` - Créer un Use Case
- `Ctrl+Shift+Alt+R` - Créer un Repository
- `Ctrl+Shift+Alt+C` - Créer un Controller

## 📝 Templates inclus

### 🎯 **ASP.NET Core**
- **Controllers** - Contrôleurs API avec actions CRUD
- **Repositories** - Pattern Repository avec interface
- **Use Cases** - Logique métier avec Clean Architecture

### 🧪 **Tests Unitaires**
- **Test Methods** - Méthodes de test avec Arrange/Act/Assert
- **Mock Setup** - Configuration des mocks avec Moq
- **Integration Tests** - Tests d'intégration pour APIs

### 🔧 **Utilities**
- **Custom Templates** - Chargez vos propres templates YAML
- **Fix Tests** - Template pour corriger les tests cassés

## 🏗️ Architecture

L'extension suit une architecture SOLID avec :

```
src/
├── core/
│   ├── services/          # Services métier
│   ├── types/             # Types TypeScript
│   └── ui/               # Gestion des WebViews
├── templates/
│   ├── loader/           # Chargement des templates
│   └── parser/           # Parser YAML
├── ui/
│   ├── react/            # Composants React
│   └── webviews/         # WebViews VS Code
└── templates/            # Templates YAML
```

### Composants clés
- **TemplateService** - Gestion des templates et génération de prompts
- **UserPreferencesService** - Préférences utilisateur et historique
- **React Components** - Interface utilisateur moderne
- **YAML Parser** - Support des templates personnalisés

## ⚙️ Créer des templates personnalisés

Créez un fichier `.yaml` dans le dossier `templates/` :

```yaml
name: "Mon Template Custom"
description: "Description de mon template"
category: "Custom"
fields:
  - key: "className"
    label: "Nom de la classe"
    type: "text"
    required: true
    placeholder: "ex: MyClass"
  
  - key: "namespace"
    label: "Namespace"
    type: "text"
    defaultValue: "MyApp"
    
  - key: "includeInterface"
    label: "Inclure une interface"
    type: "checkbox"

prompt: |
  Créez une classe C# avec les spécifications suivantes :
  
  Classe : {{className}}
  Namespace : {{namespace}}
  {{#if includeInterface}}
  - Implémente une interface I{{className}}
  {{/if}}
  
  Générez le code complet avec :
  - Propriétés appropriées
  - Constructeur
  - Méthodes essentielles
```

## 🎨 Types de champs supportés

| Type | Description | Exemple |
|------|-------------|---------|
| `text` | Champ texte simple | Nom de classe |
| `textarea` | Texte multiligne | Description longue |
| `select` | Liste déroulante | Choix prédéfinis |
| `checkbox` | Case à cocher | Oui/Non |
| `radio` | Boutons radio | Choix unique |
| `email` | Email avec validation | contact@example.com |
| `url` | URL avec validation | https://example.com |
| `number` | Nombre avec min/max | Port, âge, etc. |

## 🔧 Configuration

Accédez aux préférences via l'interface ou modifiez :

```json
{
  "theme": "dark",
  "autoSave": true,
  "showPreview": true,
  "favoriteTemplates": ["controller", "repository"],
  "recentTemplates": ["usecase", "test-simple"]
}
```

## 🤝 Contribution

1. **Forkez** le repository
2. **Créez** une branche feature (`git checkout -b feature/AmazingFeature`)
3. **Committez** vos changements (`git commit -m 'Add AmazingFeature'`)
4. **Poussez** vers la branche (`git push origin feature/AmazingFeature`)
5. **Ouvrez** une Pull Request

## 📝 Scripts de développement

```bash
# Installation des dépendances
npm install

# Compilation de l'extension
npm run compile

# Build des WebViews React
npm run build:webviews

# Mode développement avec watch
npm run watch

# Package de l'extension
vsce package
```

## 🐛 Problèmes connus

- Les templates très complexes peuvent prendre quelques secondes à générer
- L'historique est limité à 10 éléments pour les performances

## 📄 Licence

Distribué sous licence MIT. Voir `LICENSE` pour plus d'informations.

## 🙏 Remerciements

- [VS Code Extension API](https://code.visualstudio.com/api)
- [React](https://reactjs.org/) pour l'interface utilisateur
- [TypeScript](https://www.typescriptlang.org/) pour le typage

---

## 📊 Statistiques

![GitHub stars](https://img.shields.io/github/stars/Litybe/extensionTemplatePrompt)
![GitHub issues](https://img.shields.io/github/issues/Litybe/extensionTemplatePrompt)
![GitHub license](https://img.shields.io/github/license/Litybe/extensionTemplatePrompt)

**Fait avec ❤️ pour améliorer votre productivité C#**
