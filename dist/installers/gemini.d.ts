import { BaseInstaller, InstallConfig, InstallStatus } from './base';
export declare class GeminiInstaller extends BaseInstaller {
    private getConfigPath;
    install(config: InstallConfig): Promise<void>;
    checkStatus(): Promise<InstallStatus>;
    uninstall(): Promise<void>;
}
