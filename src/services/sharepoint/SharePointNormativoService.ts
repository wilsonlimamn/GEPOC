import { INormativoService } from '../interfaces';
import {
  AtualizarStatusInput,
  CriarSubmissaoInput,
  StatusSubmissao,
  Submissao,
  SubmissaoHistoricoItem,
} from '../../types/normativo';
import { SHAREPOINT_CONFIG, SharePointConfig } from '../../config/sharepointConfig';

interface SharePointAttachment {
  FileName: string;
  ServerRelativeUrl: string;
}

interface SharePointListItem {
  Id: number;
  Title: string;
  Versao?: string;
  Alteracoes?: string;
  Observacoes?: string;
  Status?: StatusSubmissao;
  Protocolo?: string;
  HistoricoJson?: string;
  ArquivoTamanho?: number;
  Created?: string;
  Author?: {
    Title?: string;
    EMail?: string;
  };
  AttachmentFiles?: SharePointAttachment[];
}

function formatSharePointDatePtBr(isoDate?: string): string {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  const datePart = date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const timePart = date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${datePart} ${timePart}`;
}

function formatNowPtBr(): string {
  return formatSharePointDatePtBr(new Date().toISOString());
}

function parseHistorico(raw?: string): SubmissaoHistoricoItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SubmissaoHistoricoItem[]) : [];
  } catch {
    return [];
  }
}

export class SharePointNormativoService implements INormativoService {
  private readonly config: SharePointConfig;

  constructor(config: SharePointConfig = SHAREPOINT_CONFIG) {
    this.config = config;
  }

  private get listApiBase(): string {
    const safeRelativeUrl = this.config.listRelativeUrl.replace(/'/g, "''");
    return `${this.config.siteUrl}/_api/web/GetList('${safeRelativeUrl}')`;
  }

  private get selectFields(): string {
    const c = this.config.columns;
    return [
      c.id,
      c.titulo,
      c.versao,
      c.alteracoes,
      c.observacoes,
      c.status,
      c.protocolo,
      c.historicoJson,
      c.arquivoTamanho,
      c.dataEnvio,
      `${c.solicitante}/Title`,
      `${c.solicitante}/EMail`,
      `${c.anexos}/FileName`,
      `${c.anexos}/ServerRelativeUrl`,
    ].join(',');
  }

  private mapItemToSubmissao(item: SharePointListItem): Submissao {
    const attachment = item.AttachmentFiles?.[0];
    const origin = new URL(this.config.siteUrl).origin;
    const arquivoUrl = attachment?.ServerRelativeUrl
      ? `${origin}${attachment.ServerRelativeUrl}`
      : undefined;

    return {
      id: String(item.Id),
      titulo: item.Title ?? '',
      versao: item.Versao ?? '',
      alteracoes: item.Alteracoes ?? '',
      observacoes: item.Observacoes ?? '',
      status: item.Status ?? 'Enviado',
      protocolo: item.Protocolo ?? `GEPOQ-${new Date().getFullYear()}-${String(item.Id).padStart(4, '0')}`,
      dataEnvio: formatSharePointDatePtBr(item.Created),
      historico: parseHistorico(item.HistoricoJson),
      solicitante: {
        nome: item.Author?.Title ?? '',
        email: item.Author?.EMail ?? '',
      },
      arquivo: {
        nome: attachment?.FileName ?? 'Minuta anexada',
        tamanho: Number(item.ArquivoTamanho ?? 0),
        url: arquivoUrl,
      },
    };
  }

  private async getRequestDigest(): Promise<string> {
    const response = await fetch(`${this.config.siteUrl}/_api/contextinfo`, {
      method: 'POST',
      headers: {
        Accept: 'application/json;odata=nometadata',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Falha ao obter FormDigestValue do SharePoint (${response.status}).`);
    }

    const data = (await response.json()) as { FormDigestValue?: string };
    if (!data.FormDigestValue) {
      throw new Error('Token FormDigestValue ausente na resposta do SharePoint.');
    }
    return data.FormDigestValue;
  }

  async listarTodas(): Promise<Submissao[]> {
    const url = `${this.listApiBase}/items?$select=${encodeURIComponent(
      this.selectFields
    )}&$expand=Author,AttachmentFiles&$orderby=Id desc&$top=500`;

    const response = await fetch(url, {
      headers: {
        Accept: 'application/json;odata=nometadata',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Erro ao listar submissões no SharePoint (${response.status}).`);
    }

    const payload = (await response.json()) as { value?: SharePointListItem[] };
    return (payload.value ?? []).map((item) => this.mapItemToSubmissao(item));
  }

  async listarPorSolicitante(emailSolicitante: string): Promise<Submissao[]> {
    const safeEmail = emailSolicitante.replace(/'/g, "''");
    const filter = `Author/EMail eq '${safeEmail}'`;
    const url = `${this.listApiBase}/items?$select=${encodeURIComponent(
      this.selectFields
    )}&$expand=Author,AttachmentFiles&$filter=${encodeURIComponent(
      filter
    )}&$orderby=Id desc&$top=500`;

    const response = await fetch(url, {
      headers: {
        Accept: 'application/json;odata=nometadata',
      },
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Erro ao filtrar solicitações do autor no SharePoint (${response.status}).`);
    }

    const payload = (await response.json()) as { value?: SharePointListItem[] };
    return (payload.value ?? []).map((item) => this.mapItemToSubmissao(item));
  }

  async obterPorId(id: string): Promise<Submissao | null> {
    const numericId = Number(id);
    if (!Number.isFinite(numericId)) return null;

    const url = `${this.listApiBase}/items(${numericId})?$select=${encodeURIComponent(
      this.selectFields
    )}&$expand=Author,AttachmentFiles`;

    const response = await fetch(url, {
      headers: {
        Accept: 'application/json;odata=nometadata',
      },
      credentials: 'include',
    });

    if (response.status === 404) return null;
    if (!response.ok) {
      throw new Error(`Erro ao carregar detalhes da submissão no SharePoint (${response.status}).`);
    }

    const item = (await response.json()) as SharePointListItem;
    return this.mapItemToSubmissao(item);
  }

  async criarSolicitacao(input: CriarSubmissaoInput): Promise<Submissao> {
    const { values, solicitante } = input;
    if (!values.arquivo) {
      throw new Error('O arquivo da minuta é obrigatório.');
    }

    const digest = await this.getRequestDigest();
    const now = formatNowPtBr();
    const year = new Date().getFullYear();
    const randomSeq = String(Math.floor(1000 + Math.random() * 9000));
    const protocolo = `GEPOQ-${year}-${randomSeq}`;

    const initialHistorico: SubmissaoHistoricoItem[] = [
      {
        quem: `${solicitante.name} (${solicitante.role})`,
        quando: now,
        de: null,
        para: 'Enviado',
        comentario: 'Solicitação de revisão normativa enviada pelo portal.',
      },
    ];

    const c = this.config.columns;
    const body: Record<string, unknown> = {
      [c.titulo]: values.titulo,
      [c.versao]: values.versao,
      [c.alteracoes]: values.alteracoes,
      [c.observacoes]: values.observacoes,
      [c.status]: 'Enviado',
      [c.protocolo]: protocolo,
      [c.historicoJson]: JSON.stringify(initialHistorico),
      [c.arquivoTamanho]: values.arquivo.size,
      [c.notificadoGepoq]: false,
    };

    const createResponse = await fetch(`${this.listApiBase}/items`, {
      method: 'POST',
      headers: {
        Accept: 'application/json;odata=nometadata',
        'Content-Type': 'application/json;odata=nometadata',
        'X-RequestDigest': digest,
      },
      credentials: 'include',
      body: JSON.stringify(body),
    });

    if (!createResponse.ok) {
      throw new Error(`Erro ao criar registro na lista ${this.config.listName} (${createResponse.status}).`);
    }

    const createdItem = (await createResponse.json()) as SharePointListItem;
    const fileBuffer = await values.arquivo.arrayBuffer();
    const encodedFileName = encodeURIComponent(values.arquivo.name);

    const attachResponse = await fetch(
      `${this.listApiBase}/items(${createdItem.Id})/AttachmentFiles/add(FileName='${encodedFileName}')`,
      {
        method: 'POST',
        headers: {
          Accept: 'application/json;odata=nometadata',
          'X-RequestDigest': digest,
        },
        credentials: 'include',
        body: fileBuffer,
      }
    );

    if (!attachResponse.ok) {
      throw new Error(`Registro criado, mas falhou o envio do anexo (${attachResponse.status}).`);
    }

    const refreshed = await this.obterPorId(String(createdItem.Id));
    if (!refreshed) {
      throw new Error('Não foi possível recuperar a submissão recém-criada.');
    }
    return refreshed;
  }

  async atualizarStatus(input: AtualizarStatusInput): Promise<Submissao> {
    const { submissaoId, novoStatus, comentario, responsavel } = input;
    const current = await this.obterPorId(submissaoId);
    if (!current) {
      throw new Error('Solicitação não encontrada na lista do SharePoint.');
    }

    const digest = await this.getRequestDigest();
    const updatedHistorico: SubmissaoHistoricoItem[] = [
      ...current.historico,
      {
        quem: `${responsavel.name} (${responsavel.role})`,
        quando: formatNowPtBr(),
        de: current.status,
        para: novoStatus,
        comentario,
      },
    ];

    const c = this.config.columns;
    const patchBody: Record<string, unknown> = {
      [c.status]: novoStatus,
      [c.historicoJson]: JSON.stringify(updatedHistorico),
    };

    const response = await fetch(`${this.listApiBase}/items(${current.id})`, {
      method: 'POST',
      headers: {
        Accept: 'application/json;odata=nometadata',
        'Content-Type': 'application/json;odata=nometadata',
        'X-RequestDigest': digest,
        'IF-MATCH': '*',
        'X-HTTP-Method': 'MERGE',
      },
      credentials: 'include',
      body: JSON.stringify(patchBody),
    });

    if (!response.ok) {
      throw new Error(`Erro ao atualizar status no SharePoint (${response.status}).`);
    }

    const refreshed = await this.obterPorId(current.id);
    if (!refreshed) {
      throw new Error('Não foi possível recarregar a submissão após atualização.');
    }
    return refreshed;
  }
}
