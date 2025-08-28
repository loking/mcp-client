export interface InstallConfig {
    apiKey: string;
    serverUrl: string;
}
export interface InstallStatus {
    installed: boolean;
    configPath?: string;
    details?: string;
}
export declare abstract class BaseInstaller {
    abstract install(config: InstallConfig): Promise<void>;
    abstract checkStatus(): Promise<InstallStatus>;
    abstract uninstall(): Promise<void>;
    protected getDefaultConfig(config: InstallConfig): {
        name: string;
        version: string;
        capabilities: {
            tools: {};
        };
        tools: {
            name: string;
            description: string;
        }[];
        serverUrl: string;
        apiKey: string;
    };
}
