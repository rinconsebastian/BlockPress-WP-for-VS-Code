"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DocumentManager = void 0;
const vscode = require("vscode");
const path = require("path");
const os = require("os");
const wordpress_1 = require("./wordpress");
class DocumentManager {
    authManager;
    constructor(authManager) {
        this.authManager = authManager;
    }
    async openPage(page) {
        let folderUri = vscode.workspace.workspaceFolders?.[0]?.uri;
        let targetUri;
        if (folderUri) {
            targetUri = vscode.Uri.joinPath(folderUri, '.blockpress', `${page.pageId}-${this.sanitizeTitle(page.title)}.html`);
        }
        else {
            // Fallback to system temp directory
            const tempDir = os.tmpdir();
            targetUri = vscode.Uri.file(path.join(tempDir, 'blockpress', `${page.pageId}-${this.sanitizeTitle(page.title)}.html`));
        }
        // Write content to the file
        const contentUint8Array = new TextEncoder().encode(page.rawContent);
        await vscode.workspace.fs.writeFile(targetUri, contentUint8Array);
        // Open the document
        const document = await vscode.workspace.openTextDocument(targetUri);
        await vscode.window.showTextDocument(document);
    }
    async saveCurrentPage(document) {
        const fileName = path.basename(document.fileName);
        const match = fileName.match(/^(\d+)-/);
        if (!match) {
            vscode.window.showErrorMessage('This does not seem to be a BlockPress page file.');
            return;
        }
        const pageId = parseInt(match[1]);
        const content = document.getText();
        vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title: "Saving to WordPress...",
            cancellable: false
        }, async () => {
            const creds = await this.authManager.getCredentials();
            if (!creds.url || !creds.username || !creds.appPassword) {
                vscode.window.showErrorMessage('Not connected to WordPress.');
                return;
            }
            try {
                const wpApi = new wordpress_1.WordPressAPI(creds.url, creds.username, creds.appPassword);
                await wpApi.updatePage(pageId, content);
                vscode.window.showInformationMessage(`Page ${pageId} updated successfully on WordPress!`);
            }
            catch (error) {
                vscode.window.showErrorMessage(`Failed to update page: ${error.message}`);
            }
        });
    }
    sanitizeTitle(title) {
        return title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    }
}
exports.DocumentManager = DocumentManager;
//# sourceMappingURL=documentManager.js.map