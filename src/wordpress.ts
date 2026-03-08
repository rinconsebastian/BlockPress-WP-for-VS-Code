import axios from 'axios';

export class WordPressAPI {
    private url: string;
    private username: string;
    private appPassword: string;

    constructor(url: string, username: string, appPassword: string) {
        // Clean trailing slash
        this.url = url.endsWith('/') ? url.slice(0, -1) : url;
        this.username = username;
        this.appPassword = appPassword;
    }

    private getHeaders() {
        const token = Buffer.from(`${this.username}:${this.appPassword}`).toString('base64');
        return {
            'Authorization': `Basic ${token}`,
            'Content-Type': 'application/json'
        };
    }

    public async testConnection(): Promise<{ success: boolean; message?: string }> {
        try {
            const response = await axios.get(`${this.url}/wp-json/wp/v2/users/me`, {
                headers: this.getHeaders()
            });
            if (response.status === 200) {
                return { success: true };
            } else {
                return { success: false, message: `Unexpected status code: ${response.status}` };
            }
        } catch (error: any) {
            console.error('WP API Error: Connection Test Failed.', error);
            
            let errorMessage = 'Unknown error occurred.';
            if (error.response) {
                // The request was made and the server responded with a status code
                // that falls out of the range of 2xx
                errorMessage = `Server Error: ${error.response.status} - ${error.response.data?.message || error.response.statusText}`;
            } else if (error.request) {
                // The request was made but no response was received
                errorMessage = 'No response from server. Check your URL and connection.';
            } else {
                // Something happened in setting up the request that triggered an Error
                errorMessage = error.message;
            }
            return { success: false, message: errorMessage };
        }
    }

    public async getPages(): Promise<any[]> {
        try {
            // Fetch pages, per_page=100 for simplicity in this version.
            // context=edit is required to get raw_content and other editable fields
            const response = await axios.get(`${this.url}/wp-json/wp/v2/pages?per_page=100&context=edit`, {
                headers: this.getHeaders()
            });

            if (Array.isArray(response.data)) {
                return response.data;
            } else if (response.data && typeof response.data === 'object') {
                // Sometimes WP returns an error object (like 401/403) with a 200 status in certain bad configs
                const errMsg = response.data.message || 'Unknown object returned instead of an array of pages';
                throw new Error(errMsg);
            }

            return [];
        } catch (error: any) {
            console.error('WP API Error: Failed to fetch pages.', error);
            const msg = error.response?.data?.message || error.message || 'Failed to fetch pages';
            throw new Error(msg);
        }
    }

    public async updatePage(id: number, rawContent: string): Promise<boolean> {
        try {
            const response = await axios.post(`${this.url}/wp-json/wp/v2/pages/${id}`, {
                content: rawContent
            }, {
                headers: this.getHeaders()
            });
            return response.status === 200;
        } catch (error) {
            console.error('WP API Error: Failed to update page.', error);
            throw error;
        }
    }
}
