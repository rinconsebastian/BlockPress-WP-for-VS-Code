"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = require("vscode");
const auth_1 = require("./auth");
const ConfigWebview_1 = require("./views/ConfigWebview");
const PagesTreeProvider_1 = require("./views/PagesTreeProvider");
const documentManager_1 = require("./documentManager");
function activate(context) {
    console.log('BlockPress is now active!');
    const authManager = new auth_1.AuthManager(context);
    const configProvider = new ConfigWebview_1.ConfigWebviewProvider(context.extensionUri, authManager);
    context.subscriptions.push(vscode.window.registerWebviewViewProvider(ConfigWebview_1.ConfigWebviewProvider.viewType, configProvider));
    const pagesProvider = new PagesTreeProvider_1.PagesTreeProvider(authManager);
    vscode.window.registerTreeDataProvider('blockpress.pagesView', pagesProvider);
    vscode.commands.registerCommand('blockpress.refreshPages', () => {
        pagesProvider.refresh();
    });
    const docManager = new documentManager_1.DocumentManager(authManager);
    vscode.commands.registerCommand('blockpress.openPage', async (page) => {
        await docManager.openPage(page);
    });
    vscode.commands.registerCommand('blockpress.savePage', async (uri) => {
        const document = vscode.window.activeTextEditor?.document;
        if (document) {
            await docManager.saveCurrentPage(document);
        }
        else {
            vscode.window.showErrorMessage('No active document to save.');
        }
    });
    let disposable = vscode.commands.registerCommand('blockpress.connect', () => {
        vscode.window.showInformationMessage('Hello from BlockPress!');
    });
    context.subscriptions.push(disposable);
}
function deactivate() { }
//# sourceMappingURL=extension.js.map