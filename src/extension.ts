import * as vscode from 'vscode';
import { ExtensionControllerV2 } from './core/controllers/ExtensionControllerV2';

let extensionController: ExtensionControllerV2;

export function activate(context: vscode.ExtensionContext) {
    try {
        console.log('Activating C# Templates Extension...');
        
        // Initialize the refactored extension controller
        extensionController = new ExtensionControllerV2(context);
        
        console.log('C# Templates Extension activated successfully!');
        
        // Optional: Run diagnostics in development mode
        if (process.env.NODE_ENV === 'development') {
            extensionController.runDiagnostics().then(result => {
                console.log('Extension diagnostics:', result);
                if (!result.summary?.success) {
                    console.warn('Some diagnostics checks failed');
                }
            });
        }
        
    } catch (error) {
        console.error('Error activating extension:', error);
        vscode.window.showErrorMessage(`Erreur lors de l'activation de l'extension: ${error}`);
    }
}

export function deactivate() {
    try {
        console.log('Deactivating C# Templates Extension...');
        
        if (extensionController) {
            extensionController.dispose();
        }
        
        console.log('C# Templates Extension deactivated successfully!');
    } catch (error) {
        console.error('Error deactivating extension:', error);
    }
}
