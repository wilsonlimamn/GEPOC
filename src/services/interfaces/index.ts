import { INormativoService } from './INormativoService';
import { IUsuarioService } from './IUsuarioService';
import { INotificacaoService } from './INotificacaoService';

export type { INormativoService, IUsuarioService, INotificacaoService };

export interface IPortalServices {
  normativoService: INormativoService;
  usuarioService: IUsuarioService;
  notificacaoService: INotificacaoService;
}
