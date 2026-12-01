import { UserProfileRole, Usuario } from '../../types/normativo';

export interface IUsuarioService {
  obterUsuarioAtual(): Promise<Usuario>;
  listarPerfisDisponiveis(): Promise<UserProfileRole[]>;
  alternarPerfil(role: UserProfileRole): Promise<Usuario>;
}
