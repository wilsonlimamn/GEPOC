import { INormativoService } from '../interfaces';
import {
  AtualizarStatusInput,
  CriarSubmissaoInput,
  Submissao,
} from '../../types/normativo';
import {
  INITIAL_SUBMISSIONS,
  formatCurrentDateTimePtBr,
  generateProtocolNumber,
} from '../../data/mockData';

function cloneSubmissao(item: Submissao): Submissao {
  return {
    ...item,
    solicitante: { ...item.solicitante },
    arquivo: { ...item.arquivo },
    historico: item.historico.map((entry) => ({ ...entry })),
  };
}

export class MockNormativoService implements INormativoService {
  private submissoes: Submissao[];

  constructor(initialData: Submissao[] = INITIAL_SUBMISSIONS) {
    this.submissoes = initialData.map(cloneSubmissao);
  }

  async listarTodas(): Promise<Submissao[]> {
    return this.submissoes.map(cloneSubmissao);
  }

  async listarPorSolicitante(emailSolicitante: string): Promise<Submissao[]> {
    return this.submissoes
      .filter((item) => item.solicitante.email === emailSolicitante)
      .map(cloneSubmissao);
  }

  async obterPorId(id: string): Promise<Submissao | null> {
    const found = this.submissoes.find((item) => item.id === id);
    return found ? cloneSubmissao(found) : null;
  }

  async criarSolicitacao(input: CriarSubmissaoInput): Promise<Submissao> {
    const { values, solicitante } = input;
    if (!values.arquivo) {
      throw new Error('O arquivo da minuta é obrigatório.');
    }

    const timestamp = formatCurrentDateTimePtBr();
    const novaSubmissao: Submissao = {
      id: `sub-${Date.now()}`,
      protocolo: generateProtocolNumber(),
      titulo: values.titulo,
      versao: values.versao,
      arquivo: {
        nome: values.arquivo.name,
        tamanho: values.arquivo.size,
      },
      alteracoes: values.alteracoes,
      observacoes: values.observacoes,
      dataEnvio: timestamp,
      status: 'Enviado',
      solicitante: {
        nome: solicitante.name,
        email: solicitante.email,
      },
      historico: [
        {
          quem: `${solicitante.name} (${solicitante.role})`,
          quando: timestamp,
          de: null,
          para: 'Enviado',
          comentario: 'Solicitação de revisão normativa enviada pelo portal.',
        },
      ],
    };

    this.submissoes = [novaSubmissao, ...this.submissoes];
    return cloneSubmissao(novaSubmissao);
  }

  async atualizarStatus(input: AtualizarStatusInput): Promise<Submissao> {
    const { submissaoId, novoStatus, comentario, responsavel } = input;
    const index = this.submissoes.findIndex((item) => item.id === submissaoId);
    if (index === -1) {
      throw new Error('Solicitação não encontrada.');
    }

    const timestamp = formatCurrentDateTimePtBr();
    const current = this.submissoes[index];
    const updated: Submissao = {
      ...current,
      status: novoStatus,
      historico: [
        ...current.historico,
        {
          quem: `${responsavel.name} (${responsavel.role})`,
          quando: timestamp,
          de: current.status,
          para: novoStatus,
          comentario,
        },
      ],
    };

    this.submissoes[index] = updated;
    return cloneSubmissao(updated);
  }
}
