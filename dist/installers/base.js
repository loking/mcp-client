"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseInstaller = void 0;
class BaseInstaller {
    getDefaultConfig(config) {
        return {
            name: 'i18n-agent',
            version: '1.0.0',
            capabilities: {
                tools: {},
            },
            tools: [
                {
                    name: 'translate_text',
                    description: 'Translate text from one language to another with cultural context',
                },
                {
                    name: 'translate_file',
                    description: 'Translate file content while preserving structure and format',
                },
                {
                    name: 'list_supported_languages',
                    description: 'Get list of supported languages with quality ratings',
                },
            ],
            serverUrl: config.serverUrl,
            apiKey: config.apiKey,
        };
    }
}
exports.BaseInstaller = BaseInstaller;
