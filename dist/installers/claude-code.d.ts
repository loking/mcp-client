import { BaseInstaller, InstallConfig, InstallStatus } from './base';
export declare class ClaudeCodeInstaller extends BaseInstaller {
    private getConfigPath;
    private getMcpClientPath;
    install(config: InstallConfig): Promise<void>;
    checkStatus(): Promise<InstallStatus>;
    uninstall(): Promise<void>;
    private generateMcpClientScript;
}
