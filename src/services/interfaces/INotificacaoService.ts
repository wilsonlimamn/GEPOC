import { NotificacaoRegistro, Submissao } from '../../types/normativo';

export interface INotificacaoService {
  notificarEnvioNormativo(submissao: Submissao): Promise<NotificacaoRegistro>;
  notificarAlteracaoStatus(
    submissao: Submissao,
    comentario: string
  ): Promise<NotificacaoRegistro>;
  obterLembreteBizagi(): string;
  listarNotificacoesRecentes(): Promise<NotificacaoRegistro[]>;
}
