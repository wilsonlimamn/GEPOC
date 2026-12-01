import { IPortalServices } from '../interfaces';
import { MockNormativoService } from './MockNormativoService';
import { MockUsuarioService } from './MockUsuarioService';
import { MockNotificacaoService } from './MockNotificacaoService';

export function createMockServices(): IPortalServices {
  return {
    normativoService: new MockNormativoService(),
    usuarioService: new MockUsuarioService(),
    notificacaoService: new MockNotificacaoService(),
  };
}
