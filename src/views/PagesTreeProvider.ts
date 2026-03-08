import * as vscode from 'vscode';
import { WordPressAPI } from '../wordpress';
import { AuthManager } from '../auth';
import { PageAnalyzer, EditorType } from '../analyzer';

export class PageItem extends vscode.TreeItem {
    constructor(
        public readonly pageId: number,
        public readonly title: string,
        public readonly rawContent: string,
        public readonly editorType: EditorType,
        public readonly collapsibleState: vscode.TreeItemCollapsibleState
    ) {
        super(title, collapsibleState);
        this.id = pageId.toString();
        this.tooltip = `Page: ${this.title} (ID: ${this.pageId}) - Editor: ${this.editorType}`;
        this.description = this.editorType;
        
        // Define icons based on editor type
        if (this.editorType === EditorType.ELEMENTOR) {
            this.iconPath = new vscode.ThemeIcon('layout-sidebar-left');
        } else if (this.editorType === EditorType.GUTENBERG) {
            this.iconPath = new vscode.ThemeIcon('symbol-property');
        } else {
            this.iconPath = new vscode.ThemeIcon('file');
        }

        // Only Gutenberg pages are allowed to be opened/edited right now
        if (this.editorType === EditorType.GUTENBERG || this.editorType === EditorType.UNKNOWN) {
            this.command = {
                command: 'blockpress.openPage',
                title: 'Open Page',
                arguments: [this]
            };
        }
    }
}

export class PagesTreeProvider implements vscode.TreeDataProvider<PageItem> {
    private _onDidChangeTreeData: vscode.EventEmitter<PageItem | undefined | null | void> = new vscode.EventEmitter<PageItem | undefined | null | void>();
    readonly onDidChangeTreeData: vscode.Event<PageItem | undefined | null | void> = this._onDidChangeTreeData.event;

    constructor(private authManager: AuthManager) { }

    refresh(): void {
        this._onDidChangeTreeData.fire();
    }

    getTreeItem(element: PageItem): vscode.TreeItem {
        return element;
    }

    async getChildren(element?: PageItem): Promise<PageItem[]> {
        if (element) {
            return Promise.resolve([]);
        }

        const creds = await this.authManager.getCredentials();
        if (!creds.url || !creds.username || !creds.appPassword) {
            vscode.window.showInformationMessage('Connect to WordPress first.');
            return Promise.resolve([]);
        }

        try {
            const wpApi = new WordPressAPI(creds.url, creds.username, creds.appPassword);
            const pages = await wpApi.getPages();
            console.log(`[BlockPress Debug] Fetched ${pages.length} pages. Raw API response payload:`, pages);

            if (!pages || pages.length === 0) {
                vscode.window.showInformationMessage('No pages found on this WordPress site.');
                return [];
            }

            return pages.map(page => {
                const title = page.title?.rendered || 'Untitled';
                const content = page.content?.raw || page.content?.rendered || '';
                const editorType = PageAnalyzer.detectEditor(content);

                return new PageItem(
                    page.id,
                    title,
                    content,
                    editorType,
                    vscode.TreeItemCollapsibleState.None
                );
            });
        } catch (error: any) {
            vscode.window.showErrorMessage(`Failed to load pages: ${error.message}`);
            return Promise.resolve([]);
        }
    }
}
