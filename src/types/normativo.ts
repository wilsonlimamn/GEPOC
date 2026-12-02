export type UserProfileRole = 'Autor' | 'Analista GEPOQ' | 'Administrador';

export type NavigationView = 'revisao' | 'solicitacoes' | 'painel' | 'diretrizes';

export type StatusSubmissao =
  | 'Enviado'
  | 'Em análise'
  | 'Conforme'
  | 'Ajustes necessários';

export interface Usuario {
  id: string;
  name: string;
  email: string;
  role: UserProfileRole;
  jobTitle: string;
  department: string;
  initials: string;
  avatarUrl: string;
}

export interface SubmissaoArquivo {
  nome: string;
  tamanho: number;
  url?: string;
}

export interface SubmissaoSolicitante {
  nome: string;
  email: string;
}

export interface SubmissaoHistoricoItem {
  quem: string;
  quando: string;
  de: StatusSubmissao | null;
  para: StatusSubmissao;
  comentario: string;
}

export interface Submissao {
  id: string;
  titulo: string;
  versao: string;
  alteracoes: string;
  observacoes: string;
  status: StatusSubmissao;
  protocolo: string;
  dataEnvio: string;
  historico: SubmissaoHistoricoItem[];
  solicitante: SubmissaoSolicitante;
  arquivo: SubmissaoArquivo;
}

export interface NormativoFormValues {
  titulo: string;
  versao: string;
  arquivo: File | null;
  alteracoes: string;
  observacoes: string;
}

export interface CriarSubmissaoInput {
  values: NormativoFormValues;
  solicitante: Usuario;
}

export interface AtualizarStatusInput {
  submissaoId: string;
  novoStatus: StatusSubmissao;
  comentario: string;
  responsavel: Usuario;
}

export interface NotificacaoRegistro {
  id: string;
  tipo: 'SUBMISSAO_NORMATIVO' | 'ATUALIZACAO_STATUS' | 'LEMBRETE_BIZAGI';
  destinatario: string;
  assunto: string;
  mensagem: string;
  protocolo: string;
  enviadaEm: string;
}
