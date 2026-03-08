import * as vscode from 'vscode';
import { AuthManager } from '../auth';
import { WordPressAPI } from '../wordpress';

export class ConfigWebviewProvider implements vscode.WebviewViewProvider {
    public static readonly viewType = 'blockpress.configView';
    private _view?: vscode.WebviewView;

    constructor(
        private readonly _extensionUri: vscode.Uri,
        private readonly authManager: AuthManager
    ) { }

    public resolveWebviewView(
        webviewView: vscode.WebviewView,
        context: vscode.WebviewViewResolveContext,
        _token: vscode.CancellationToken,
    ) {
        this._view = webviewView;

        webviewView.webview.options = {
            enableScripts: true,
            localResourceRoots: [this._extensionUri]
        };

        this.updateWebview();

        webviewView.webview.onDidReceiveMessage(async (data) => {
            switch (data.type) {
                case 'saveCredentials': {
                    const { url, username, password } = data;
                    if (!url || !username || !password) {
                        vscode.window.showErrorMessage('All fields are required.');
                        return;
                    }

                    vscode.window.withProgress({
                        location: vscode.ProgressLocation.Notification,
                        title: "Testing Connection to WordPress...",
                        cancellable: false
                    }, async (progress) => {
                        const wpApi = new WordPressAPI(url, username, password);
                        const connectionStatus = await wpApi.testConnection();

                        if (connectionStatus.success) {
                            await this.authManager.saveCredentials(url, username, password);
                            vscode.window.showInformationMessage('Successfully connected to WordPress!');
                            
                            // Trigger an event or command to refresh the tree view
                            vscode.commands.executeCommand('blockpress.refreshPages');
                            
                            this.updateWebview();
                        } else {
                            const errorMsg = connectionStatus.message ? `Connection failed: ${connectionStatus.message}` : 'Connection failed. Please check your credentials and URL.';
                            vscode.window.showErrorMessage(errorMsg);
                        }
                    });
                    break;
                }
                case 'clearCredentials': {
                    await this.authManager.clearCredentials();
                    vscode.window.showInformationMessage('Credentials cleared.');
                    vscode.commands.executeCommand('blockpress.refreshPages');
                    this.updateWebview();
                    break;
                }
            }
        });
    }

    private async updateWebview() {
        if (this._view) {
            this._view.webview.html = await this._getHtmlForWebview();
        }
    }

    private async _getHtmlForWebview() {
        const hasCredentials = await this.authManager.hasCredentials();
        let currentUrl = '';
        let currentUsername = '';

        if (hasCredentials) {
            const creds = await this.authManager.getCredentials();
            currentUrl = creds.url || '';
            currentUsername = creds.username || '';
        }

        const bodyContent = hasCredentials 
            ? `
                <div class="success-message">
                    <h3>✅ Connected</h3>
                    <p><strong>URL:</strong> ${currentUrl}</p>
                    <p><strong>User:</strong> ${currentUsername}</p>
                </div>
                <button class="danger" id="clearBtn">Disconnect</button>
            `
            : `
                <div class="form-group">
                    <label for="url">WordPress Site URL</label>
                    <input type="url" id="url" placeholder="https://example.com" />
                </div>
                <div class="form-group">
                    <label for="username">WordPress Username</label>
                    <input type="text" id="username" placeholder="admin" />
                </div>
                <div class="form-group">
                    <label for="password">Application Password</label>
                    <input type="password" id="password" placeholder="xxxx xxxx xxxx xxxx" />
                </div>
                <button id="saveBtn">Connect to WordPress</button>
                <p class="help-text">You need to create an Application Password in your WordPress Users > Profile page.</p>
            `;

        return `<!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>BlockPress Config</title>
                <style>
                    body { font-family: var(--vscode-font-family); padding: 10px; color: var(--vscode-foreground); }
                    .form-group { margin-bottom: 15px; }
                    label { display: block; margin-bottom: 5px; font-size: 12px; }
                    input { 
                        width: 100%; 
                        padding: 6px; 
                        box-sizing: border-box; 
                        background: var(--vscode-input-background); 
                        color: var(--vscode-input-foreground);
                        border: 1px solid var(--vscode-input-border);
                        border-radius: 2px;
                    }
                    button { 
                        width: 100%; 
                        padding: 8px; 
                        background: var(--vscode-button-background); 
                        color: var(--vscode-button-foreground); 
                        border: none; 
                        cursor: pointer;
                        border-radius: 2px;
                    }
                    button:hover { background: var(--vscode-button-hoverBackground); }
                    button.danger { background: #d32f2f; color: white; margin-top: 15px; }
                    button.danger:hover { background: #b71c1c; }
                    .success-message { padding: 10px; border-left: 4px solid #4CAF50; background: var(--vscode-textBlockQuote-background); }
                    .help-text { font-size: 11px; opacity: 0.8; margin-top: 10px; }
                </style>
            </head>
            <body>
                <h2>WP Connection</h2>
                ${bodyContent}

                <script>
                    const vscode = acquireVsCodeApi();
                    
                    const saveBtn = document.getElementById('saveBtn');
                    if (saveBtn) {
                        saveBtn.addEventListener('click', () => {
                            const url = document.getElementById('url').value;
                            const username = document.getElementById('username').value;
                            const password = document.getElementById('password').value;
                            vscode.postMessage({ type: 'saveCredentials', url, username, password });
                        });
                    }

                    const clearBtn = document.getElementById('clearBtn');
                    if (clearBtn) {
                        clearBtn.addEventListener('click', () => {
                            vscode.postMessage({ type: 'clearCredentials' });
                        });
                    }
                </script>
            </body>
            </html>`;
    }
}
