import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { ServiceProvider } from './services/ServiceContext';
import { createMockServices } from './services/mock/createMockServices';
import { NavigationProvider } from './navigation/NavigationContext';

const services = createMockServices();

createRoot(document.getElementById('root')!).render(
  <ServiceProvider services={services}>
    <NavigationProvider initialView="revisao">
      <App />
    </NavigationProvider>
  </ServiceProvider>
);

