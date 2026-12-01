import React, { createContext, useContext } from 'react';
import { IPortalServices } from './interfaces';

const ServiceContext = createContext<IPortalServices | null>(null);

interface ServiceProviderProps {
  services: IPortalServices;
  children: React.ReactNode;
}

export function ServiceProvider({ services, children }: ServiceProviderProps) {
  return (
    <ServiceContext.Provider value={services}>
      {children}
    </ServiceContext.Provider>
  );
}

export function useServices(): IPortalServices {
  const ctx = useContext(ServiceContext);
  if (!ctx) {
    throw new Error('useServices deve ser utilizado dentro de um ServiceProvider.');
  }
  return ctx;
}
