import * as vscode from 'vscode';
import { ExtensionController } from './core/services/extensionController';

let extensionController: ExtensionController;

export function activate(context: vscode.ExtensionContext) {

    
    // Initialiser le contrôleur principal
    extensionController = new ExtensionController(context);
}

export function deactivate() {
    // Nettoyage si nécessaire
}
