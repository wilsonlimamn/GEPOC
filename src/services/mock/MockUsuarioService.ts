import { IUsuarioService } from '../interfaces';
import { UserProfileRole, Usuario } from '../../types/normativo';
import { PROFILE_USERS } from '../../data/mockData';

export class MockUsuarioService implements IUsuarioService {
  private currentRole: UserProfileRole = 'Autor';
  private readonly availableRoles: UserProfileRole[] = [
    'Autor',
    'Analista GEPOQ',
    'Administrador',
  ];

  async obterUsuarioAtual(): Promise<Usuario> {
    return { ...PROFILE_USERS[this.currentRole] };
  }

  async listarPerfisDisponiveis(): Promise<UserProfileRole[]> {
    return [...this.availableRoles];
  }

  async alternarPerfil(role: UserProfileRole): Promise<Usuario> {
    this.currentRole = role;
    return { ...PROFILE_USERS[this.currentRole] };
  }
}
