# 📝 Exemples de Templates YAML

Ce dossier contient des exemples de templates YAML pour créer vos propres templates personnalisés dans l'extension C# Templates Generator.

## 📋 Templates disponibles

### 1. `usecase-template.yaml`
Template complet pour créer des Use Cases avec repository optionnel.
- **Champs conditionnels** : Les champs repository apparaissent seulement si "Repository nécessaire" = "Oui"
- **Règles métier** : Gestion des validations et points d'attention
- **Template de prompt** : Génération automatique selon les choix

### 2. `controller-template.yaml`
Template pour créer des Controllers REST avec Use Cases optionnels.
- **Use Cases dynamiques** : Choix entre créer nouveaux ou utiliser existants
- **Endpoints configurables** : Méthodes HTTP, chemins, types de requête/réponse
- **Gestion d'erreurs** : Attributs de validation et codes d'erreur

### 3. `repository-template.yaml`
Template pour créer des Repositories avec différents types de stockage.
- **Suggestions intelligentes** : Les opérations s'adaptent au type de stockage
- **Spécificités techniques** : Pagination, indexation, soft delete
- **Contraintes métier** : Règles de suppression, audit trail

## 🎯 Format YAML

### Structure de base
```yaml
name: "Nom du Template"
description: "Description courte"
id: "identifiant-unique"
fields:
  - key: "champId"
    label: "Label affiché"
    type: "text|select|multiline"
    required: true|false
    placeholder: "Texte d'aide"
    options: ["Option1", "Option2"]  # Pour type select
    dependsOn:  # Pour champs conditionnels
      field: "autreChamp"
      value: "valeurCondition"
prompt_template: |
  Template de génération avec {{variables}}
  {% if condition %}Texte conditionnel{% endif %}
```

### Types de champs supportés

#### `text`
Champ texte simple
```yaml
- key: "className"
  label: "Nom de la classe"
  type: "text"
  required: true
  placeholder: "ex: UserService"
```

#### `select`
Menu déroulant
```yaml
- key: "framework"
  label: "Framework"
  type: "select"
  options: ["ASP.NET Core", "WPF", "Console"]
  required: true
```

#### `multiline`
Zone de texte multi-lignes
```yaml
- key: "features"
  label: "Fonctionnalités"
  type: "multiline"
  required: false
  placeholder: "Une fonctionnalité par ligne"
```

### Champs conditionnels

Utilisez `dependsOn` pour afficher des champs selon une condition :

```yaml
- key: "repositoryName"
  label: "Nom du Repository"
  type: "text"
  dependsOn:
    field: "needRepository"
    value: "Oui"
```

### Template de prompt

Utilisez la syntaxe template pour générer le prompt :

```yaml
prompt_template: |
  Je veux créer {{className}} pour {{purpose}}.
  
  {% if needDatabase == "Oui" %}
  **Base de données :**
  - Type : {{dbType}}
  - Table : {{tableName}}
  {% endif %}
  
  **Fonctionnalités :**
  {% for feature in features.split(',') %}
  - {{feature.strip()}}
  {% endfor %}
```

#### Variables disponibles
- `{{nomDuChamp}}` : Valeur du champ
- `{% if condition %}...{% endif %}` : Condition
- `{% for item in liste.split(',') %}...{% endfor %}` : Boucle
- `{{item.strip()}}` : Supprime les espaces

## 🚀 Utilisation

1. **Créer votre fichier YAML** en vous basant sur les exemples
2. **Tester la syntaxe** avec un validateur YAML en ligne
3. **Charger dans l'extension** via "📁 Charger un fichier YAML"
4. **Tester le formulaire** généré automatiquement

## 💡 Conseils

- **Commencez simple** : Créez d'abord un template avec quelques champs
- **Testez progressivement** : Ajoutez les champs conditionnels étape par étape  
- **Réutilisez les exemples** : Copiez et adaptez les templates existants
- **Validez le YAML** : Utilisez un validateur pour éviter les erreurs de syntaxe

## 🔧 Suggestions avancées

Pour des templates plus sophistiqués, vous pouvez :
- **Imbriquer les conditions** : `{% if A %}{% if B %}...{% endif %}{% endif %}`
- **Utiliser des variables complexes** : Combiner plusieurs champs
- **Créer des listes dynamiques** : Boucles sur des champs multilignes
- **Ajouter de la logique** : Conditions multiples avec `and`, `or`

Les templates YAML vous donnent une flexibilité totale pour créer exactement les formulaires dont vous avez besoin ! 🎨
