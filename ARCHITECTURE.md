# Architecture de l'Extension C# Templates

## Vue d'ensemble

L'extension a été refactorisée pour suivre une architecture modulaire et maintenable. Le code est maintenant organisé en modules logiques avec des responsabilités claires.

## Structure des dossiers

```
src/
├── core/                    # Logique métier principale
│   ├── types/              # Types et interfaces TypeScript
│   │   ├── template.ts     # Types pour les templates
│   │   ├── webview.ts      # Types pour les WebViews
│   │   └── index.ts        # Export centralisé des types
│   ├── services/           # Services métier
│   │   ├── templateService.ts    # Service principal de gestion des templates
│   │   └── extensionController.ts # Contrôleur principal de l'extension
│   └── utils/              # Utilitaires (à développer)
├── ui/                     # Interface utilisateur
│   ├── webviews/           # WebViews
│   │   ├── homeWebView.ts  # WebView de la page d'accueil
│   │   └── formWebView.ts  # WebView des formulaires
│   └── components/         # Composants réutilisables
│       └── htmlGenerator.ts # Générateur HTML pour les WebViews
├── templates/              # Gestion des templates
│   ├── parser/             # Parsing YAML
│   │   └── yamlParser.ts   # Parser YAML personnalisé
│   └── loader/             # Chargement des templates
│       └── templateLoader.ts # Service de chargement des templates
└── extension.ts            # Point d'entrée principal
```

## Modules principaux

### 1. Core - Logique métier

#### Types (`core/types/`)
- **`template.ts`** : Définit les interfaces pour les templates et leurs champs
- **`webview.ts`** : Définit les types pour les messages WebView
- **`index.ts`** : Export centralisé pour faciliter les imports

#### Services (`core/services/`)
- **`templateService.ts`** : Service principal qui orchestre toutes les opérations sur les templates
  - Chargement des templates
  - Validation des formulaires
  - Génération des prompts
  - Gestion des champs conditionnels

- **`extensionController.ts`** : Contrôleur principal qui gère l'interface utilisateur
  - Enregistrement des commandes VS Code
  - Gestion des WebViews
  - Orchestration des interactions utilisateur

### 2. Templates - Gestion des templates

#### Parser (`templates/parser/`)
- **`yamlParser.ts`** : Parser YAML personnalisé sans dépendances externes
  - Parsing des fichiers YAML de templates
  - Validation de la structure
  - Gestion des champs conditionnels

#### Loader (`templates/loader/`)
- **`templateLoader.ts`** : Service de chargement des templates
  - Chargement des templates par défaut
  - Chargement des templates personnalisés
  - Sauvegarde et suppression de templates

### 3. UI - Interface utilisateur

#### WebViews (`ui/webviews/`)
- **`homeWebView.ts`** : WebView de la page d'accueil
  - Affichage des templates disponibles
  - Gestion du drag & drop pour les templates personnalisés
  - Navigation vers les formulaires

- **`formWebView.ts`** : WebView des formulaires de templates
  - Affichage des champs du template
  - Gestion des champs conditionnels
  - Validation en temps réel

#### Composants (`ui/components/`)
- **`htmlGenerator.ts`** : Générateur HTML pour les WebViews
  - Génération du HTML pour la page d'accueil
  - Génération du HTML pour les formulaires
  - Styles CSS et scripts JavaScript intégrés

## Flux de données

```
1. Activation de l'extension
   ↓
2. ExtensionController initialise TemplateService
   ↓
3. TemplateService charge les templates via TemplateLoader
   ↓
4. YamlParser parse les fichiers YAML
   ↓
5. Utilisateur ouvre le sélecteur de templates
   ↓
6. HomeWebView affiche les templates via HtmlGenerator
   ↓
7. Utilisateur sélectionne un template
   ↓
8. FormWebView affiche le formulaire
   ↓
9. TemplateService valide et génère le prompt
   ↓
10. Prompt affiché dans l'éditeur VS Code
```

## Avantages de cette architecture

### ✅ **Séparation des responsabilités**
- Chaque module a une responsabilité claire et unique
- Facilite la maintenance et les tests

### ✅ **Modularité**
- Les composants peuvent être modifiés indépendamment
- Facilite l'ajout de nouvelles fonctionnalités

### ✅ **Réutilisabilité**
- Les services peuvent être réutilisés dans différents contextes
- Les composants UI sont génériques

### ✅ **Testabilité**
- Chaque module peut être testé isolément
- Interfaces claires facilitent les mocks

### ✅ **Maintenabilité**
- Code organisé et documenté
- Structure logique et intuitive

### ✅ **Extensibilité**
- Facile d'ajouter de nouveaux types de templates
- Architecture prête pour de nouvelles fonctionnalités

## Conventions de nommage

- **Fichiers** : camelCase.ts
- **Classes** : PascalCase
- **Interfaces** : PascalCase avec préfixe I (optionnel)
- **Méthodes** : camelCase
- **Constantes** : UPPER_SNAKE_CASE
- **Types** : PascalCase

## Ajout de nouvelles fonctionnalités

Pour ajouter une nouvelle fonctionnalité :

1. **Définir les types** dans `core/types/`
2. **Créer le service** dans `core/services/`
3. **Ajouter l'UI** dans `ui/`
4. **Intégrer** dans `ExtensionController`
5. **Tester** et documenter

Cette architecture permet une évolution continue et maintenable de l'extension.
