"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PagesTreeProvider = exports.PageItem = void 0;
const vscode = require("vscode");
const wordpress_1 = require("../wordpress");
const analyzer_1 = require("../analyzer");
class PageItem extends vscode.TreeItem {
    pageId;
    title;
    rawContent;
    editorType;
    collapsibleState;
    constructor(pageId, title, rawContent, editorType, collapsibleState) {
        super(title, collapsibleState);
        this.pageId = pageId;
        this.title = title;
        this.rawContent = rawContent;
        this.editorType = editorType;
        this.collapsibleState = collapsibleState;
        this.id = pageId.toString();
        this.tooltip = `Page: ${this.title} (ID: ${this.pageId}) - Editor: ${this.editorType}`;
        this.description = this.editorType;
        // Define icons based on editor type
        if (this.editorType === analyzer_1.EditorType.ELEMENTOR) {
            this.iconPath = new vscode.ThemeIcon('layout-sidebar-left');
        }
        else if (this.editorType === analyzer_1.EditorType.GUTENBERG) {
            this.iconPath = new vscode.ThemeIcon('symbol-property');
        }
        else {
            this.iconPath = new vscode.ThemeIcon('file');
        }
        // Only Gutenberg pages are allowed to be opened/edited right now
        if (this.editorType === analyzer_1.EditorType.GUTENBERG || this.editorType === analyzer_1.EditorType.UNKNOWN) {
            this.command = {
                command: 'blockpress.openPage',
                title: 'Open Page',
                arguments: [this]
            };
        }
    }
}
exports.PageItem = PageItem;
class PagesTreeProvider {
    authManager;
    _onDidChangeTreeData = new vscode.EventEmitter();
    onDidChangeTreeData = this._onDidChangeTreeData.event;
    constructor(authManager) {
        this.authManager = authManager;
    }
    refresh() {
        this._onDidChangeTreeData.fire();
    }
    getTreeItem(element) {
        return element;
    }
    async getChildren(element) {
        if (element) {
            return Promise.resolve([]);
        }
        const creds = await this.authManager.getCredentials();
        if (!creds.url || !creds.username || !creds.appPassword) {
            vscode.window.showInformationMessage('Connect to WordPress first.');
            return Promise.resolve([]);
        }
        try {
            const wpApi = new wordpress_1.WordPressAPI(creds.url, creds.username, creds.appPassword);
            const pages = await wpApi.getPages();
            console.log(`[BlockPress Debug] Fetched ${pages.length} pages. Raw API response payload:`, pages);
            if (!pages || pages.length === 0) {
                vscode.window.showInformationMessage('No pages found on this WordPress site.');
                return [];
            }
            return pages.map(page => {
                const title = page.title?.rendered || 'Untitled';
                const content = page.content?.raw || page.content?.rendered || '';
                const editorType = analyzer_1.PageAnalyzer.detectEditor(content);
                return new PageItem(page.id, title, content, editorType, vscode.TreeItemCollapsibleState.None);
            });
        }
        catch (error) {
            vscode.window.showErrorMessage(`Failed to load pages: ${error.message}`);
            return Promise.resolve([]);
        }
    }
}
exports.PagesTreeProvider = PagesTreeProvider;
//# sourceMappingURL=PagesTreeProvider.js.map