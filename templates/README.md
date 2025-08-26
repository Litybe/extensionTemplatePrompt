# Templates C# - Structure YAML

Ce dossier contient tous les templates par défaut de l'extension C# Templates Generator.

## Structure des fichiers YAML

Chaque template est défini dans un fichier YAML avec la structure suivante :

```yaml
name: "Nom du template"
description: "Description du template"
id: "identifiant-unique"
fields:
  - key: "nomDuChamp"
    label: "Libellé affiché"
    type: "text|select|multiline"
    required: true|false
    options: ["Option1", "Option2"]  # Pour type: select
    placeholder: "Texte d'aide"
    dependsOn:
      field: "nomDuChampDependance"
      value: "ValeurRequise"
prompt_template: |
  Template de prompt avec variables {{variable}}
  et conditions {% if condition %}...{% endif %}
```

## Types de champs disponibles

- **text** : Champ de texte simple
- **select** : Liste déroulante avec options
- **multiline** : Zone de texte multi-lignes

## Fonctionnalités avancées

### Champs conditionnels
Utilisez `dependsOn` pour afficher un champ seulement si un autre champ a une valeur spécifique :

```yaml
- key: "repositoryName"
  label: "Nom du Repository"
  type: "text"
  dependsOn:
    field: "needRepository"
    value: "Oui"
```

### Templates de prompt
Le champ `prompt_template` utilise la syntaxe Jinja2 pour :
- Variables : `{{nomVariable}}`
- Conditions : `{% if condition %}...{% endif %}`
- Boucles : `{% for item in items %}...{% endfor %}`

## Templates disponibles

1. **usecase.yaml** - Use Case complet avec repository optionnel
2. **usecase-simple.yaml** - Use Case simple avec repository existant
3. **controller.yaml** - Controller complet avec Use Cases optionnels
4. **controller-simple.yaml** - Controller simple avec Use Cases existants
5. **repository.yaml** - Repository complet
6. **fix-tests.yaml** - Correction de tests unitaires

## Personnalisation

Pour créer vos propres templates, placez-les dans le dossier `custom-templates/` de l'extension. Ils seront automatiquement chargés et pourront remplacer les templates par défaut.
