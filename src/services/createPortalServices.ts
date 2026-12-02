import { IPortalServices } from './interfaces';
import { createMockServices } from './mock/createMockServices';
import { SharePointNormativoService } from './sharepoint/SharePointNormativoService';
import { SHAREPOINT_CONFIG } from '../config/sharepointConfig';

export function createPortalServices(): IPortalServices {
  const mockServices = createMockServices();
  const useSharePoint = import.meta.env.VITE_USE_SHAREPOINT === 'true';

  if (!useSharePoint) {
    return mockServices;
  }

  return {
    ...mockServices,
    normativoService: new SharePointNormativoService(SHAREPOINT_CONFIG),
  };
}
