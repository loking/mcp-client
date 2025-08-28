import { BaseInstaller, InstallConfig, InstallStatus } from './base';
export declare class CursorInstaller extends BaseInstaller {
    private getConfigPath;
    private getExtensionsPath;
    install(config: InstallConfig): Promise<void>;
    checkStatus(): Promise<InstallStatus>;
    uninstall(): Promise<void>;
}
