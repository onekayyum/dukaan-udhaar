import { createActor, type backendInterface, type CreateActorOptions } from './backend';

interface Config {
  backend_base_url: string;
}

let configCache: Config | null = null;

export async function loadConfig(): Promise<Config> {
  if (configCache) return configCache;

  const envBaseUrl = process.env.BASE_URL || '/';
  const baseUrl = envBaseUrl.endsWith('/') ? envBaseUrl : `${envBaseUrl}/`;

  try {
    const response = await fetch(`${baseUrl}env.json`);
    const config = await response.json();
    configCache = {
      backend_base_url:
        config?.backend_base_url && config.backend_base_url !== 'undefined'
          ? config.backend_base_url
          : '',
    };
    return configCache;
  } catch {
    configCache = { backend_base_url: '' };
    return configCache;
  }
}

export async function createActorWithConfig(
  options?: CreateActorOptions,
): Promise<backendInterface> {
  const config = await loadConfig();
  return createActor('local-backend', undefined, undefined, {
    ...options,
    baseUrl: options?.baseUrl ?? config.backend_base_url,
  });
}
