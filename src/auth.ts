import * as vscode from 'vscode';

export const WP_URL_KEY = 'blockpress.wpUrl';
export const WP_USERNAME_KEY = 'blockpress.wpUsername';
export const WP_APP_PASSWORD_KEY = 'blockpress.wpAppPassword';

export class AuthManager {
    constructor(private context: vscode.ExtensionContext) {}

    public async saveCredentials(url: string, username: string, appPassword: string): Promise<void> {
        await this.context.secrets.store(WP_URL_KEY, url);
        await this.context.secrets.store(WP_USERNAME_KEY, username);
        await this.context.secrets.store(WP_APP_PASSWORD_KEY, appPassword);
    }

    public async getCredentials(): Promise<{ url: string | undefined, username: string | undefined, appPassword: string | undefined }> {
        const url = await this.context.secrets.get(WP_URL_KEY);
        const username = await this.context.secrets.get(WP_USERNAME_KEY);
        const appPassword = await this.context.secrets.get(WP_APP_PASSWORD_KEY);
        
        return { url, username, appPassword };
    }

    public async clearCredentials(): Promise<void> {
        await this.context.secrets.delete(WP_URL_KEY);
        await this.context.secrets.delete(WP_USERNAME_KEY);
        await this.context.secrets.delete(WP_APP_PASSWORD_KEY);
    }

    public async hasCredentials(): Promise<boolean> {
        const { url, username, appPassword } = await this.getCredentials();
        return !!(url && username && appPassword);
    }
}
