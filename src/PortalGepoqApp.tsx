import { useMemo } from 'react';
import App from './App';
import { NavigationProvider } from './navigation/NavigationContext';
import { ServiceProvider } from './services/ServiceContext';
import { IPortalServices } from './services/interfaces';
import { createMockServices } from './services/mock/createMockServices';
import { NavigationView } from './types/normativo';

export interface PortalGepoqAppProps {
  services?: IPortalServices;
  initialView?: NavigationView;
}

export default function PortalGepoqApp({
  services,
  initialView = 'revisao',
}: PortalGepoqAppProps) {
  const resolvedServices = useMemo(
    () => services ?? createMockServices(),
    [services]
  );

  return (
    <ServiceProvider services={resolvedServices}>
      <NavigationProvider initialView={initialView}>
        <App />
      </NavigationProvider>
    </ServiceProvider>
  );
}
