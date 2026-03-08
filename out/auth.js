"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthManager = exports.WP_APP_PASSWORD_KEY = exports.WP_USERNAME_KEY = exports.WP_URL_KEY = void 0;
exports.WP_URL_KEY = 'blockpress.wpUrl';
exports.WP_USERNAME_KEY = 'blockpress.wpUsername';
exports.WP_APP_PASSWORD_KEY = 'blockpress.wpAppPassword';
class AuthManager {
    context;
    constructor(context) {
        this.context = context;
    }
    async saveCredentials(url, username, appPassword) {
        await this.context.secrets.store(exports.WP_URL_KEY, url);
        await this.context.secrets.store(exports.WP_USERNAME_KEY, username);
        await this.context.secrets.store(exports.WP_APP_PASSWORD_KEY, appPassword);
    }
    async getCredentials() {
        const url = await this.context.secrets.get(exports.WP_URL_KEY);
        const username = await this.context.secrets.get(exports.WP_USERNAME_KEY);
        const appPassword = await this.context.secrets.get(exports.WP_APP_PASSWORD_KEY);
        return { url, username, appPassword };
    }
    async clearCredentials() {
        await this.context.secrets.delete(exports.WP_URL_KEY);
        await this.context.secrets.delete(exports.WP_USERNAME_KEY);
        await this.context.secrets.delete(exports.WP_APP_PASSWORD_KEY);
    }
    async hasCredentials() {
        const { url, username, appPassword } = await this.getCredentials();
        return !!(url && username && appPassword);
    }
}
exports.AuthManager = AuthManager;
//# sourceMappingURL=auth.js.map