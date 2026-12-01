import { INotificacaoService } from '../interfaces';
import { NotificacaoRegistro, Submissao } from '../../types/normativo';
import { formatCurrentDateTimePtBr } from '../../data/mockData';

export class MockNotificacaoService implements INotificacaoService {
  private registros: NotificacaoRegistro[] = [];

  async notificarEnvioNormativo(submissao: Submissao): Promise<NotificacaoRegistro> {
    const registro: NotificacaoRegistro = {
      id: `notif-${Date.now()}`,
      tipo: 'SUBMISSAO_NORMATIVO',
      destinatario: 'GRUPO GEPOQ',
      assunto: `[Portal GEPOQ] Nova revisão: ${submissao.titulo} (${submissao.protocolo})`,
      mensagem: `Nova minuta recebida de ${submissao.solicitante.nome} (${submissao.solicitante.email}) — Versão ${submissao.versao}.`,
      protocolo: submissao.protocolo,
      enviadaEm: formatCurrentDateTimePtBr(),
    };
    this.registros = [registro, ...this.registros];
    return { ...registro };
  }

  async notificarAlteracaoStatus(
    submissao: Submissao,
    comentario: string
  ): Promise<NotificacaoRegistro> {
    const registro: NotificacaoRegistro = {
      id: `notif-${Date.now()}`,
      tipo: 'ATUALIZACAO_STATUS',
      destinatario: submissao.solicitante.email,
      assunto: `[Portal GEPOQ] Atualização de status (${submissao.protocolo}): ${submissao.status}`,
      mensagem: comentario,
      protocolo: submissao.protocolo,
      enviadaEm: formatCurrentDateTimePtBr(),
    };
    this.registros = [registro, ...this.registros];
    return { ...registro };
  }

  obterLembreteBizagi(): string {
    return 'Enviar e-mail ao GRUPO GEPOQ anexando o arquivo de projeto do Bizagi (.bpm)';
  }

  async listarNotificacoesRecentes(): Promise<NotificacaoRegistro[]> {
    return this.registros.map((item) => ({ ...item }));
  }
}
