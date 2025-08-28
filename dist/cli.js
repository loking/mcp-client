#!/usr/bin/env node
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const commander_1 = require("commander");
const chalk_1 = __importDefault(require("chalk"));
const ora_1 = __importDefault(require("ora"));
const inquirer_1 = __importDefault(require("inquirer"));
const claude_code_1 = require("./installers/claude-code");
const gemini_1 = require("./installers/gemini");
const cursor_1 = require("./installers/cursor");
const program = new commander_1.Command();
program
    .name('i18n-agent-mcp')
    .description('Install i18n-agent MCP client for AI development environments')
    .version('1.0.0');
program
    .command('install')
    .description('Install MCP client for specified IDE')
    .option('--claude-code', 'Install for Claude Code CLI')
    .option('--gemini', 'Install for Gemini IDE')
    .option('--cursor', 'Install for Cursor IDE')
    .option('--api-key <key>', 'Set API key for i18n-agent service')
    .option('--server-url <url>', 'Set custom server URL (default: production)')
    .action(async (options) => {
    console.log(chalk_1.default.blue.bold('🌐 i18n Agent MCP Client Installer'));
    console.log(chalk_1.default.gray('Setting up translation capabilities for your AI development environment\\n'));
    try {
        // Determine which installer to use
        let installer;
        let ideName;
        if (options.claudeCode) {
            installer = new claude_code_1.ClaudeCodeInstaller();
            ideName = 'Claude Code';
        }
        else if (options.gemini) {
            installer = new gemini_1.GeminiInstaller();
            ideName = 'Gemini IDE';
        }
        else if (options.cursor) {
            installer = new cursor_1.CursorInstaller();
            ideName = 'Cursor';
        }
        else {
            // Interactive mode - ask user to choose
            const { ide } = await inquirer_1.default.prompt([
                {
                    type: 'list',
                    name: 'ide',
                    message: 'Which AI development environment would you like to install for?',
                    choices: [
                        { name: 'Claude Code (Anthropic)', value: 'claude-code' },
                        { name: 'Gemini IDE (Google)', value: 'gemini' },
                        { name: 'Cursor (Anysphere)', value: 'cursor' },
                    ],
                },
            ]);
            switch (ide) {
                case 'claude-code':
                    installer = new claude_code_1.ClaudeCodeInstaller();
                    ideName = 'Claude Code';
                    break;
                case 'gemini':
                    installer = new gemini_1.GeminiInstaller();
                    ideName = 'Gemini IDE';
                    break;
                case 'cursor':
                    installer = new cursor_1.CursorInstaller();
                    ideName = 'Cursor';
                    break;
            }
        }
        if (!installer) {
            console.error(chalk_1.default.red('❌ No installer selected'));
            process.exit(1);
        }
        // Get API key if not provided
        let apiKey = options.apiKey;
        if (!apiKey) {
            console.log(chalk_1.default.yellow('🔑 API Key Setup'));
            console.log(chalk_1.default.gray('You need an API key to use i18n-agent translation services.'));
            console.log(chalk_1.default.blue('💡 Get your API key at: https://app.i18nagent.ai'));
            console.log(chalk_1.default.gray('   • Sign up to get your API key'));
            console.log(chalk_1.default.gray('   • Pay-per-use pricing - only pay for what you translate\\n'));
            const { keyChoice } = await inquirer_1.default.prompt([
                {
                    type: 'list',
                    name: 'keyChoice',
                    message: 'How would you like to proceed?',
                    choices: [
                        { name: 'I have an API key (paste it now)', value: 'enter' },
                        { name: 'Use demo key for testing (limited functionality)', value: 'demo' },
                        { name: 'Open browser to get API key first', value: 'browser' },
                    ],
                },
            ]);
            if (keyChoice === 'browser') {
                console.log(chalk_1.default.blue('🌐 Opening https://app.i18nagent.ai...'));
                // Try to open browser (cross-platform)
                const { exec } = require('child_process');
                const url = 'https://app.i18nagent.ai';
                let openCommand;
                if (process.platform === 'darwin')
                    openCommand = 'open';
                else if (process.platform === 'win32')
                    openCommand = 'start';
                else
                    openCommand = 'xdg-open';
                exec(`${openCommand} ${url}`, (error) => {
                    if (error) {
                        console.log(chalk_1.default.gray('Could not open browser automatically.'));
                        console.log(chalk_1.default.blue(`Please visit: ${url}`));
                    }
                });
                console.log(chalk_1.default.gray('\\nAfter getting your API key, run the installer again with:'));
                console.log(chalk_1.default.cyan(`npx @i18n-agent/mcp-client install --${options.claudeCode ? 'claude-code' : options.gemini ? 'gemini' : options.cursor ? 'cursor' : 'claude-code'} --api-key YOUR_API_KEY`));
                process.exit(0);
            }
            if (keyChoice === 'enter') {
                const { key } = await inquirer_1.default.prompt([
                    {
                        type: 'password',
                        name: 'key',
                        message: 'Paste your API key:',
                        mask: '*',
                        validate: (input) => {
                            if (!input || input.length < 10) {
                                return 'Please enter a valid API key (at least 10 characters)';
                            }
                            return true;
                        },
                    },
                ]);
                apiKey = key;
            }
            else {
                apiKey = 'demo-key-2025';
                console.log(chalk_1.default.yellow('⚠️  Using demo key - some features may be limited'));
            }
        }
        // Get server URL
        const serverUrl = options.serverUrl || 'http://i18n-agent-shared-alb-1223748939.eu-central-1.elb.amazonaws.com';
        console.log(chalk_1.default.cyan(`\\n🚀 Installing i18n-agent MCP client for ${ideName}...`));
        const spinner = (0, ora_1.default)('Setting up MCP configuration...').start();
        await installer.install({
            apiKey,
            serverUrl,
        });
        spinner.succeed(chalk_1.default.green('✅ Installation completed successfully!'));
        console.log(chalk_1.default.green.bold('\\n🎉 Setup Complete!'));
        console.log(chalk_1.default.white('\\nYour AI development environment now has access to:'));
        console.log(chalk_1.default.cyan('  • translate_text - Translate text with cultural context'));
        console.log(chalk_1.default.cyan('  • translate_file - Translate entire files (JSON, YAML, CSV, etc.)'));
        console.log(chalk_1.default.cyan('  • list_supported_languages - View available language pairs'));
        console.log(chalk_1.default.yellow('\\n💡 Quick Start:'));
        console.log(chalk_1.default.gray('  Ask your AI assistant: "Translate this text to Spanish: Hello World"'));
        console.log(chalk_1.default.gray('  Or: "Translate my en.json file to French"'));
        console.log(chalk_1.default.blue('\\n📚 Documentation: https://i18nagent.ai/docs/mcp-integration'));
    }
    catch (error) {
        console.error(chalk_1.default.red('❌ Installation failed:'), error instanceof Error ? error.message : String(error));
        process.exit(1);
    }
});
program
    .command('status')
    .description('Check installation status')
    .action(async () => {
    console.log(chalk_1.default.blue.bold('🔍 Checking i18n-agent MCP installation status...\\n'));
    const installers = [
        { name: 'Claude Code', installer: new claude_code_1.ClaudeCodeInstaller() },
        { name: 'Gemini IDE', installer: new gemini_1.GeminiInstaller() },
        { name: 'Cursor', installer: new cursor_1.CursorInstaller() },
    ];
    for (const { name, installer } of installers) {
        const status = await installer.checkStatus();
        const statusIcon = status.installed ? '✅' : '❌';
        const statusText = status.installed ? 'Installed' : 'Not installed';
        console.log(`${statusIcon} ${name}: ${chalk_1.default.cyan(statusText)}`);
        if (status.configPath) {
            console.log(chalk_1.default.gray(`   Config: ${status.configPath}`));
        }
        if (status.details) {
            console.log(chalk_1.default.gray(`   Details: ${status.details}`));
        }
        console.log();
    }
});
program
    .command('uninstall')
    .description('Remove MCP client configuration')
    .option('--claude-code', 'Uninstall from Claude Code CLI')
    .option('--gemini', 'Uninstall from Gemini IDE')
    .option('--cursor', 'Uninstall from Cursor IDE')
    .action(async (options) => {
    console.log(chalk_1.default.yellow.bold('🗑️ i18n Agent MCP Client Uninstaller\\n'));
    // Implementation for uninstall
    console.log(chalk_1.default.gray('Uninstall functionality will be implemented in a future version.'));
    console.log(chalk_1.default.gray('For now, you can manually remove the MCP configuration from your IDE settings.'));
});
// Handle unknown commands
program.on('command:*', () => {
    console.error(chalk_1.default.red('❌ Invalid command. Available commands: install, status, uninstall'));
    console.log(chalk_1.default.gray('Use --help for more information.'));
    process.exit(1);
});
// Show help if no command provided
if (process.argv.length === 2) {
    program.help();
}
program.parse();
