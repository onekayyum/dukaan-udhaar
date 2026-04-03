import {
  type PropsWithChildren,
  type ReactNode,
  createContext,
  useContext,
  useMemo,
  useState,
} from 'react';

export type Status = 'initializing' | 'idle' | 'logging-in' | 'success' | 'loginError';

export type InternetIdentityContext = {
  identity?: undefined;
  login: () => void;
  clear: () => void;
  loginStatus: Status;
  isInitializing: boolean;
  isLoginIdle: boolean;
  isLoggingIn: boolean;
  isLoginSuccess: boolean;
  isLoginError: boolean;
  loginError?: Error;
};

const InternetIdentityReactContext = createContext<InternetIdentityContext | undefined>(undefined);

export const useInternetIdentity = (): InternetIdentityContext => {
  const context = useContext(InternetIdentityReactContext);
  if (!context) {
    throw new Error('InternetIdentityProvider is not present. Wrap your component tree with it.');
  }
  return context;
};

export function InternetIdentityProvider({ children }: PropsWithChildren<{ children: ReactNode }>) {
  const [loginStatus] = useState<Status>('idle');

  const value = useMemo(
    () => ({
      identity: undefined,
      login: () => undefined,
      clear: () => undefined,
      loginStatus,
      isInitializing: loginStatus === 'initializing',
      isLoginIdle: loginStatus === 'idle',
      isLoggingIn: loginStatus === 'logging-in',
      isLoginSuccess: loginStatus === 'success',
      isLoginError: loginStatus === 'loginError',
      loginError: undefined,
    }),
    [loginStatus],
  );

  return (
    <InternetIdentityReactContext.Provider value={value}>
      {children}
    </InternetIdentityReactContext.Provider>
  );
}
