# 🔍 Debug étape par étape - Extension C# Templates

## 🚀 **Étapes de test**

### **1. Lancer l'extension**
```bash
1. Ouvrir VS Code
2. Appuyer sur F5 (lance une nouvelle fenêtre avec l'extension)
3. Dans la nouvelle fenêtre, appuyer sur Ctrl+Shift+Alt+T
```

### **2. Vérifications visuelles immédiates**

Vous devriez voir :
- ✅ **Badge rouge en haut à droite** : "🔍 DEBUG: X templates loaded"
- ✅ **Titre modifié** : "🎯 C# Templates Generator (React Debug Mode)"
- ✅ **Bouton de test rouge** : "🧪 TEST CLICK - Si ce bouton ne marche pas, React ne fonctionne pas"

### **3. Tests dans l'ordre**

#### **Test 1: React fonctionne-t-il ?**
1. **Cliquer sur le bouton rouge de test**
2. **Attendu** : 
   - Alert popup "Test button clicked - React is working!"
   - Log dans console F12 : `🧪 TEST BUTTON CLICKED`

**Si ça ne marche pas** : React ne se charge pas du tout

#### **Test 2: Les données sont-elles chargées ?**
1. **Ouvrir F12** → Onglet Console
2. **Chercher les logs** :
   ```
   🚀 homeWebview.tsx: Starting React initialization...
   📦 homeWebview.tsx: Root container found: true
   ⚛️ homeWebview.tsx: React root created
   🔌 homeWebview.tsx: VS Code API available: true/false
   📊 homeWebview.tsx: Initial data: {...}
   📋 homeWebview.tsx: Templates count: X
   ✅ homeWebview.tsx: React component rendered
   ```

3. **Puis chercher** :
   ```
   🚀 SimpleHome: Component mounted with: {...}
   🔄 SimpleHome: useEffect triggered - React is working!
   🔄 Available templates: [...]
   ⏰ SimpleHome: 2 seconds passed - component is active
   ```

#### **Test 3: Les événements de souris fonctionnent-ils ?**
1. **Survoler une carte de template**
2. **Attendu dans console** : `🖱️ MOUSE ENTER on template: xxx`
3. **Sortir de la carte**
4. **Attendu dans console** : `🖱️ MOUSE LEAVE on template: xxx`

**Si ça ne marche pas** : Problème avec les événements React

#### **Test 4: Le clic fonctionne-t-il ?**
1. **Cliquer sur une carte de template**
2. **Attendu dans console** :
   ```
   🖱️ CLICK DETECTED on template: xxx Template Name
   🎯 SimpleHome: Selecting template: xxx
   🔌 VS Code API available: true
   📤 Sending message to VS Code: {...}
   ✅ Message sent successfully
   ```

**Si ça s'arrête avant "Message sent"** : Problème avec le handler
**Si ça s'arrête après "Message sent"** : Problème avec VS Code

## 🔍 **Diagnostic selon les logs**

### **Cas 1: Aucun log du tout**
**Problème** : L'extension ne se lance pas ou la webview ne se charge pas
**Solutions** :
- Redémarrer VS Code
- Vérifier que F5 lance bien une nouvelle fenêtre
- Vérifier les erreurs dans Output → Extension Host

### **Cas 2: Logs d'initialisation mais pas de React**
**Problème** : Erreur JavaScript dans la webview
**Solutions** :
- F12 → Console → Chercher les erreurs
- Vérifier les erreurs de compilation webpack

### **Cas 3: React fonctionne mais pas les templates**
**Problème** : Données non transmises ou mal formatées
**Solutions** :
- Vérifier `📋 homeWebview.tsx: Templates count: 0`
- Vérifier les données dans `📊 homeWebview.tsx: Initial data:`

### **Cas 4: Clics détectés mais pas de suite**
**Problème** : Communication webview ↔ VS Code
**Solutions** :
- Vérifier `🔌 VS Code API available: false`
- Vérifier les erreurs CSP (Content Security Policy)

### **Cas 5: Messages envoyés mais pas reçus**
**Problème** : Handler VS Code non connecté
**Solutions** :
- Vérifier Output → Extension Host pour les logs de réception
- Vérifier que `ReactHomeWebView` est bien utilisé

## 🛠️ **Actions correctives**

### **Si React ne se charge pas**
```bash
# Recompiler en mode développement
npm run dev
# Vérifier les erreurs de compilation
```

### **Si les données ne se chargent pas**
```javascript
// Dans la console VS Code, vérifier :
console.log('Templates:', this.templateService.getAllTemplates());
```

### **Si VS Code API n'est pas disponible**
- Vérifier que l'extension est bien en mode debug (F5)
- Redémarrer complètement VS Code
- Vérifier les permissions de la webview

## 📋 **Checklist de validation**

- [ ] Badge debug visible en haut à droite
- [ ] Bouton de test rouge cliquable
- [ ] Logs d'initialisation dans F12
- [ ] Templates visibles (badge indique > 0)
- [ ] Survol de carte = logs mouse enter/leave
- [ ] Clic sur carte = logs complets jusqu'à "Message sent"
- [ ] Formulaire s'ouvre après clic

---

**Dites-moi exactement ce que vous voyez à chaque étape !** 🔍
