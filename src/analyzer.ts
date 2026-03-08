export enum EditorType {
    GUTENBERG = 'Gutenberg',
    ELEMENTOR = 'Elementor',
    UNKNOWN = 'Unknown'
}

export class PageAnalyzer {
    /**
     * Analyzes raw HTML/content payload to determine the builder.
     */
    public static detectEditor(rawContent: string): EditorType {
        // Elementor typically leaves these classes or IDs in the raw content if saved from it,
        // though strictly true Elementor pages have 'elementor' in their post meta. 
        // We will try to detect it by common Elementor markup if post meta is not available.
        if (rawContent.includes('elementor-page') || rawContent.includes('data-elementor-type') || rawContent.includes('elementor-widget')) {
            return EditorType.ELEMENTOR;
        }

        // Gutenberg blocks are always commented like <!-- wp:paragraph -->
        if (rawContent.includes('<!-- wp:')) {
            return EditorType.GUTENBERG;
        }

        // Default or unknown editor
        return EditorType.UNKNOWN;
    }
}
