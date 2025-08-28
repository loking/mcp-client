"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.GeminiInstaller = void 0;
const base_1 = require("./base");
const fs = __importStar(require("fs-extra"));
const path = __importStar(require("path"));
const os = __importStar(require("os"));
class GeminiInstaller extends base_1.BaseInstaller {
    getConfigPath() {
        const homeDir = os.homedir();
        // Gemini IDE configuration paths (hypothetical - adjust based on actual Gemini IDE structure)
        if (process.platform === 'win32') {
            return path.join(homeDir, 'AppData', 'Roaming', 'gemini-ide', 'extensions.json');
        }
        else if (process.platform === 'darwin') {
            return path.join(homeDir, 'Library', 'Application Support', 'gemini-ide', 'extensions.json');
        }
        else {
            return path.join(homeDir, '.config', 'gemini-ide', 'extensions.json');
        }
    }
    async install(config) {
        const configPath = this.getConfigPath();
        // Ensure config directory exists
        await fs.ensureDir(path.dirname(configPath));
        // Create Gemini-specific configuration
        const geminiConfig = {
            'i18n-agent': {
                type: 'ai-assistant-extension',
                name: 'i18n Agent Translation',
                description: 'AI-powered translation service with context awareness',
                version: '1.0.0',
                capabilities: ['translation', 'localization', 'file-processing'],
                endpoints: {
                    translate: `${config.serverUrl}/translate/text`,
                    translateFile: `${config.serverUrl}/translate/file`,
                    languages: `${config.serverUrl}/languages`,
                },
                authentication: {
                    type: 'bearer',
                    token: config.apiKey,
                },
                tools: [
                    {
                        name: 'translate_text',
                        description: 'Translate text with cultural context',
                        parameters: {
                            texts: { type: 'array', items: { type: 'string' }, required: true },
                            targetLanguage: { type: 'string', required: true },
                            sourceLanguage: { type: 'string', optional: true },
                            industry: { type: 'string', default: 'technology' },
                            region: { type: 'string', optional: true },
                        },
                    },
                    {
                        name: 'translate_file',
                        description: 'Translate structured files',
                        parameters: {
                            fileContent: { type: 'string', required: true },
                            targetLanguage: { type: 'string', required: true },
                            fileType: { type: 'string', enum: ['json', 'yaml', 'csv', 'xml', 'md'], default: 'auto' },
                        },
                    },
                ],
            },
        };
        // Read existing config or create new one
        let existingConfig = {};
        try {
            if (await fs.pathExists(configPath)) {
                const content = await fs.readFile(configPath, 'utf8');
                existingConfig = JSON.parse(content);
            }
        }
        catch (error) {
            // Start with empty config if existing is invalid
            existingConfig = {};
        }
        // Merge configurations
        const updatedConfig = { ...existingConfig, ...geminiConfig };
        // Write the updated config
        await fs.writeFile(configPath, JSON.stringify(updatedConfig, null, 2));
    }
    async checkStatus() {
        const configPath = this.getConfigPath();
        try {
            if (!(await fs.pathExists(configPath))) {
                return {
                    installed: false,
                    configPath,
                    details: 'Gemini IDE extensions config not found',
                };
            }
            const config = JSON.parse(await fs.readFile(configPath, 'utf8'));
            const hasI18nAgent = config['i18n-agent'] !== undefined;
            return {
                installed: hasI18nAgent,
                configPath,
                details: hasI18nAgent
                    ? 'i18n-agent extension configured in Gemini IDE'
                    : 'Extensions config exists but i18n-agent not configured',
            };
        }
        catch (error) {
            return {
                installed: false,
                configPath,
                details: `Error reading Gemini config: ${error instanceof Error ? error.message : String(error)}`,
            };
        }
    }
    async uninstall() {
        const configPath = this.getConfigPath();
        if (await fs.pathExists(configPath)) {
            const config = JSON.parse(await fs.readFile(configPath, 'utf8'));
            delete config['i18n-agent'];
            await fs.writeFile(configPath, JSON.stringify(config, null, 2));
        }
    }
}
exports.GeminiInstaller = GeminiInstaller;
