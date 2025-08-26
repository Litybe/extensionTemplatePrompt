# 🎯 Formulaire Dynamique YAML - Guide de Test

## ✅ **Fonctionnalités Ajoutées :**

### **1. Formulaire Dynamique**
- ✅ Génération automatique des champs basée sur le YAML
- ✅ Support de tous les types : text, select, multiline, number, date, checkbox, radio, email, url
- ✅ Validation des champs requis
- ✅ Valeurs par défaut
- ✅ Champs conditionnels (dépendances)

### **2. Types de Champs Supportés**
- **text** : Champ texte simple
- **multiline** : Zone de texte multi-lignes
- **select** : Liste déroulante avec options
- **number** : Champ numérique avec min/max/step
- **checkbox** : Case à cocher
- **radio** : Boutons radio avec options
- **date** : Sélecteur de date
- **email** : Champ email avec validation
- **url** : Champ URL avec validation

### **3. Fonctionnalités Avancées**
- **Dépendances** : Champs qui apparaissent selon d'autres valeurs
- **Validation** : Vérification des champs obligatoires
- **Génération de prompt** : Remplacement des placeholders {{key}} par les valeurs

## 🧪 **Test maintenant :**

### **1. Lancez l'extension**
```bash
F5 → Ctrl+Shift+Alt+T
```

### **2. Cliquez sur un template**
- Le formulaire s'ouvre avec les champs du YAML
- Les valeurs par défaut sont pré-remplies
- Les champs requis sont marqués avec *

### **3. Testez les différents types de champs**
- **Text** : Tapez du texte
- **Select** : Choisissez dans la liste
- **Checkbox** : Cochez/décochez
- **Radio** : Sélectionnez une option
- **Number** : Entrez un nombre
- **Date** : Sélectionnez une date

### **4. Testez les dépendances**
- Si un template a des champs conditionnels
- Changez la valeur du champ parent
- Vérifiez que les champs dépendants apparaissent/disparaissent

### **5. Testez la génération**
- Remplissez tous les champs requis
- Cliquez "Générer le Code"
- Vérifiez que le prompt est généré avec les valeurs

## 🔍 **Debug :**

### **Badge Debug**
- Affiche "View: template" quand le formulaire est ouvert
- Affiche "Opened: [nom]" quand un template est sélectionné
- Affiche "Code généré !" après génération

### **Console F12**
- Logs de sélection de template
- Logs de changement de valeurs
- Logs de génération de prompt

## 📋 **Exemple de Template YAML :**

```yaml
name: "Use Case Complexe"
id: "use-case-complex"
description: "Génère un Use Case avec validation et gestion d'erreurs"
fields:
  - key: "entityName"
    label: "Nom de l'entité"
    type: "text"
    required: true
    placeholder: "Ex: User, Product"
    
  - key: "includeValidation"
    label: "Inclure la validation"
    type: "checkbox"
    defaultValue: true
    
  - key: "validationType"
    label: "Type de validation"
    type: "select"
    options: ["FluentValidation", "DataAnnotations", "Custom"]
    dependsOn:
      field: "includeValidation"
      value: true
      
  - key: "description"
    label: "Description"
    type: "multiline"
    placeholder: "Description du Use Case..."

prompt_template: |
  Crée un Use Case pour {{entityName}} avec {{validationType}} validation.
  Description: {{description}}
```

## 🎯 **Résultat Attendu :**

1. **Formulaire dynamique** avec les champs du YAML
2. **Validation** des champs requis
3. **Génération** du prompt avec les valeurs
4. **Navigation fluide** entre liste et formulaire

---

**Testez et dites-moi si le formulaire dynamique fonctionne !** 🚀
