# 🧪 Test de l'extension C# Templates React

## 📋 Checklist des fonctionnalités à tester

### ✅ **Test 1: Ouverture de l'extension**
1. Ouvrir VS Code
2. Appuyer sur `F5` pour lancer l'extension en mode debug
3. Dans la nouvelle fenêtre VS Code, appuyer sur `Ctrl+Shift+Alt+T`
4. **Résultat attendu**: La webview React s'ouvre avec l'interface moderne

### ✅ **Test 2: Sélection de template**
1. Dans l'interface, cliquer sur un template (ex: "Use Case Simple")
2. **Résultat attendu**: Le formulaire s'ouvre avec les champs du template
3. **Debug**: Vérifier dans la console que le message `Selecting template: xxx` apparaît

### ✅ **Test 3: Fonctionnalité favoris**
1. Sur une carte de template, cliquer sur l'étoile (☆)
2. **Résultat attendu**: L'étoile devient dorée (⭐) et le template apparaît dans la section "Favoris"
3. **Debug**: Vérifier dans la console que le message `Toggling favorite: xxx` apparaît

### ✅ **Test 4: Historique des prompts**
1. Générer un prompt avec un template
2. Retourner à l'accueil (`Ctrl+Shift+Alt+T`)
3. **Résultat attendu**: Le prompt généré apparaît dans la section "📚 Historique des prompts"

### ✅ **Test 5: Recherche de templates**
1. Dans la barre de recherche, taper "use case"
2. **Résultat attendu**: Seuls les templates contenant "use case" s'affichent

## 🔧 Debug en cas de problème

### Console du développeur
1. Dans la webview, faire `F12` ou clic droit > "Inspecter l'élément"
2. Aller dans l'onglet "Console"
3. Vérifier les messages de debug et erreurs

### Logs VS Code
1. Dans VS Code principal, ouvrir `View > Output`
2. Sélectionner "Extension Host" dans le dropdown
3. Vérifier les logs de l'extension

### Messages attendus dans la console
```
ReactHomeWebView: Initializing with data: { templatesCount: X, userPreferences: {...}, promptHistoryCount: Y }
Selecting template: use-case-simple
Toggling favorite: repository-simple
```

## 🐛 Problèmes connus et solutions

### ❌ **"Aucun template trouvé"**
**Cause**: Les templates ne se chargent pas
**Solution**: Vérifier que `templateService.getAllTemplates()` retourne bien des données

### ❌ **Clic sur template ne fait rien**
**Cause**: L'API VS Code n'est pas disponible ou les handlers ne sont pas configurés
**Solution**: 
1. Vérifier la console pour `VS Code API not available`
2. S'assurer que `extensionController.ts` utilise bien `ReactHomeWebView`

### ❌ **Favoris ne s'affichent pas**
**Cause**: Les préférences utilisateur ne sont pas chargées
**Solution**: Vérifier que `userPreferencesService.getPreferences()` retourne les bonnes données

### ❌ **Historique vide**
**Cause**: L'historique n'est pas sauvegardé ou chargé
**Solution**: Vérifier `userPreferencesService.getHistory(10)`

## 🎯 Test complet réussi si :
- [x] L'extension s'ouvre sans erreur
- [x] Les templates s'affichent correctement
- [x] Le clic sur un template ouvre le formulaire
- [x] Les favoris fonctionnent (ajout/suppression)
- [x] L'historique se remplit après génération de prompts
- [x] La recherche filtre correctement les templates

---

## 🚀 Prochaines étapes après tests réussis
1. **Package l'extension**: `vsce package`
2. **Installer localement**: `code --install-extension csharp-templates-X.X.X.vsix`
3. **Tester en production**: Utiliser l'extension dans un vrai projet C#
