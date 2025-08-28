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
exports.ClaudeCodeInstaller = void 0;
const base_1 = require("./base");
const fs = __importStar(require("fs-extra"));
const path = __importStar(require("path"));
const os = __importStar(require("os"));
class ClaudeCodeInstaller extends base_1.BaseInstaller {
    getConfigPath() {
        const homeDir = os.homedir();
        // Claude Code configuration paths vary by OS
        if (process.platform === 'win32') {
            return path.join(homeDir, 'AppData', 'Roaming', 'claude-code', 'mcp_servers.json');
        }
        else if (process.platform === 'darwin') {
            return path.join(homeDir, 'Library', 'Application Support', 'claude-code', 'mcp_servers.json');
        }
        else {
            return path.join(homeDir, '.config', 'claude-code', 'mcp_servers.json');
        }
    }
    getMcpClientPath() {
        // Path to the actual MCP client script
        return path.join(__dirname, '../../templates/mcp-client.js');
    }
    async install(config) {
        const configPath = this.getConfigPath();
        const mcpClientPath = this.getMcpClientPath();
        // Ensure config directory exists
        await fs.ensureDir(path.dirname(configPath));
        // Copy MCP client script to a permanent location
        const targetMcpPath = path.join(path.dirname(configPath), 'i18n-agent-mcp-client.js');
        // Create the MCP client script with the provided configuration
        const mcpClientContent = this.generateMcpClientScript(config);
        await fs.writeFile(targetMcpPath, mcpClientContent);
        // Make it executable
        if (process.platform !== 'win32') {
            await fs.chmod(targetMcpPath, '755');
        }
        // Read existing config or create new one
        let mcpConfig = {};
        try {
            if (await fs.pathExists(configPath)) {
                const existingConfig = await fs.readFile(configPath, 'utf8');
                mcpConfig = JSON.parse(existingConfig);
            }
        }
        catch (error) {
            // If config doesn't exist or is invalid, start fresh
            mcpConfig = {};
        }
        // Add our MCP server configuration
        mcpConfig['i18n-agent'] = {
            command: 'node',
            args: [targetMcpPath],
            env: {
                API_KEY: config.apiKey,
                MCP_SERVER_URL: config.serverUrl,
            },
        };
        // Write the updated config
        await fs.writeFile(configPath, JSON.stringify(mcpConfig, null, 2));
    }
    async checkStatus() {
        const configPath = this.getConfigPath();
        try {
            if (!(await fs.pathExists(configPath))) {
                return {
                    installed: false,
                    configPath,
                    details: 'MCP configuration file not found',
                };
            }
            const config = JSON.parse(await fs.readFile(configPath, 'utf8'));
            const hasI18nAgent = config['i18n-agent'] !== undefined;
            return {
                installed: hasI18nAgent,
                configPath,
                details: hasI18nAgent
                    ? 'i18n-agent MCP server configured'
                    : 'Configuration file exists but i18n-agent not configured',
            };
        }
        catch (error) {
            return {
                installed: false,
                configPath,
                details: `Error reading config: ${error instanceof Error ? error.message : String(error)}`,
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
        // Remove the MCP client script
        const targetMcpPath = path.join(path.dirname(configPath), 'i18n-agent-mcp-client.js');
        if (await fs.pathExists(targetMcpPath)) {
            await fs.remove(targetMcpPath);
        }
    }
    generateMcpClientScript(config) {
        return `#!/usr/bin/env node

/**
 * i18n-agent MCP Client for Claude Code
 * Auto-generated by @i18n-agent/mcp-client installer
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListToolsRequestSchema,
  McpError,
} from '@modelcontextprotocol/sdk/types.js';
import axios from 'axios';
import fs from 'fs';
import path from 'path';

const server = new Server(
  {
    name: 'i18n-agent',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Configuration
const MCP_SERVER_URL = process.env.MCP_SERVER_URL || '${config.serverUrl}';
const API_KEY = process.env.API_KEY || '${config.apiKey}';

// Available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'translate_text',
        description: 'Translate text from one language to another with cultural context',
        inputSchema: {
          type: 'object',
          properties: {
            texts: {
              type: 'array',
              items: { type: 'string' },
              description: 'Array of texts to translate',
            },
            targetLanguage: {
              type: 'string',
              description: 'Target language code (e.g., "es", "fr", "ja", "de") or full name',
            },
            sourceLanguage: {
              type: 'string',
              description: 'Source language code (optional, auto-detected if not provided)',
            },
            industry: {
              type: 'string',
              description: 'Industry context (e.g., "technology", "healthcare", "finance")',
              default: 'technology',
            },
            targetAudience: {
              type: 'string',
              description: 'Target audience (e.g., "general", "technical", "casual", "formal")',
              default: 'general',
            },
            region: {
              type: 'string',
              description: 'Specific region for localization (e.g., "Spain", "Mexico", "Brazil")',
            },
          },
          required: ['texts', 'targetLanguage'],
        },
      },
      {
        name: 'translate_file',
        description: 'Translate file content while preserving structure and format. Supports JSON, YAML, XML, CSV, TXT, MD, and other text files',
        inputSchema: {
          type: 'object',
          properties: {
            filePath: {
              type: 'string',
              description: 'Path to the file to translate (required if fileContent is not provided)',
            },
            fileContent: {
              type: 'string',
              description: 'File content as string (required if filePath is not provided)',
            },
            targetLanguage: {
              type: 'string',
              description: 'Target language code or name',
            },
            sourceLanguage: {
              type: 'string',
              description: 'Source language code (auto-detected if not provided)',
            },
            fileType: {
              type: 'string',
              description: 'File type: json, yaml, yml, xml, csv, txt, md, html, properties',
              enum: ['json', 'yaml', 'yml', 'xml', 'csv', 'txt', 'md', 'html', 'properties', 'auto'],
              default: 'auto',
            },
            outputFormat: {
              type: 'string',
              description: 'Output format: same, json, yaml, txt',
              default: 'same',
            },
            preserveKeys: {
              type: 'boolean',
              description: 'Whether to preserve keys/structure (for structured files)',
              default: true,
            },
            industry: {
              type: 'string',
              description: 'Industry context',
              default: 'technology',
            },
            targetAudience: {
              type: 'string',
              description: 'Target audience',
              default: 'general',
            },
            region: {
              type: 'string',
              description: 'Specific region for localization',
            },
          },
          required: ['targetLanguage'],
        },
      },
      {
        name: 'list_supported_languages',
        description: 'Get list of supported languages with quality ratings',
        inputSchema: {
          type: 'object',
          properties: {
            includeQuality: {
              type: 'boolean',
              description: 'Include quality ratings for each language',
              default: true,
            },
          },
        },
      },
    ],
  };
});

// Tool handlers
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'translate_text':
        return await handleTranslateText(args);
      case 'translate_file':
        return await handleTranslateFile(args);
      case 'list_supported_languages':
        return await handleListLanguages(args);
      default:
        throw new McpError(ErrorCode.MethodNotFound, \`Unknown tool: \${name}\`);
    }
  } catch (error) {
    if (error instanceof McpError) {
      throw error;
    }
    throw new McpError(ErrorCode.InternalError, \`Error executing \${name}: \${error.message}\`);
  }
});

async function handleTranslateText(args: any) {
  const response = await axios.post(\`\${MCP_SERVER_URL}/translate/text\`, args, {
    headers: {
      'Authorization': \`Bearer \${API_KEY}\`,
      'Content-Type': 'application/json',
    },
  });

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(response.data, null, 2),
      },
    ],
  };
}

async function handleTranslateFile(args: any) {
  // Handle file content
  let fileContent = args.fileContent;
  if (!fileContent && args.filePath) {
    fileContent = fs.readFileSync(args.filePath, 'utf8');
  }

  if (!fileContent) {
    throw new McpError(ErrorCode.InvalidParams, 'Either filePath or fileContent must be provided');
  }

  const requestData = { ...args, fileContent };
  delete requestData.filePath; // Remove filePath from request

  const response = await axios.post(\`\${MCP_SERVER_URL}/translate/file\`, requestData, {
    headers: {
      'Authorization': \`Bearer \${API_KEY}\`,
      'Content-Type': 'application/json',
    },
  });

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(response.data, null, 2),
      },
    ],
  };
}

async function handleListLanguages(args: any) {
  const response = await axios.get(\`\${MCP_SERVER_URL}/languages\`, {
    headers: {
      'Authorization': \`Bearer \${API_KEY}\`,
    },
    params: args,
  });

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(response.data, null, 2),
      },
    ],
  };
}

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('i18n-agent MCP server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error in main():', error);
  process.exit(1);
});
`;
    }
}
exports.ClaudeCodeInstaller = ClaudeCodeInstaller;
