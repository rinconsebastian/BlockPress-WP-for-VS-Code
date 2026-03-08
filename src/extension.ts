import * as vscode from 'vscode';
import { AuthManager } from './auth';
import { ConfigWebviewProvider } from './views/ConfigWebview';
import { PagesTreeProvider, PageItem } from './views/PagesTreeProvider';
import { DocumentManager } from './documentManager';

export function activate(context: vscode.ExtensionContext) {
    console.log('BlockPress is now active!');

    const authManager = new AuthManager(context);
    const configProvider = new ConfigWebviewProvider(context.extensionUri, authManager);

    context.subscriptions.push(
        vscode.window.registerWebviewViewProvider(
            ConfigWebviewProvider.viewType,
            configProvider
        )
    );

    const pagesProvider = new PagesTreeProvider(authManager);
    vscode.window.registerTreeDataProvider('blockpress.pagesView', pagesProvider);

    vscode.commands.registerCommand('blockpress.refreshPages', () => {
        pagesProvider.refresh();
    });

    const docManager = new DocumentManager(authManager);

    vscode.commands.registerCommand('blockpress.openPage', async (page: PageItem) => {
        await docManager.openPage(page);
    });

    vscode.commands.registerCommand('blockpress.savePage', async (uri?: vscode.Uri) => {
        const document = vscode.window.activeTextEditor?.document;
        if (document) {
            await docManager.saveCurrentPage(document);
        } else {
            vscode.window.showErrorMessage('No active document to save.');
        }
    });

    let disposable = vscode.commands.registerCommand('blockpress.connect', () => {
        vscode.window.showInformationMessage('Hello from BlockPress!');
    });

    context.subscriptions.push(disposable);
}

export function deactivate() {}
