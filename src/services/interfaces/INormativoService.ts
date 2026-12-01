import {
  AtualizarStatusInput,
  CriarSubmissaoInput,
  Submissao,
} from '../../types/normativo';

export interface INormativoService {
  listarTodas(): Promise<Submissao[]>;
  listarPorSolicitante(emailSolicitante: string): Promise<Submissao[]>;
  obterPorId(id: string): Promise<Submissao | null>;
  criarSolicitacao(input: CriarSubmissaoInput): Promise<Submissao>;
  atualizarStatus(input: AtualizarStatusInput): Promise<Submissao>;
}
