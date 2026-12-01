import { Submissao, UserProfileRole, Usuario } from '../types/normativo';

export const PROFILE_USERS: Record<UserProfileRole, Usuario> = {
  Autor: {
    id: 'usr-autor-01',
    name: 'Mariana Costa',
    email: 'mariana.costa@corp.gov.br',
    role: 'Autor',
    jobTitle: 'Autora de Processos de TI',
    department: 'Coordenação de Operações de TI',
    initials: 'MC',
    avatarUrl: '/src/assets/images/avatar_gepoq_analyst_1796123307814.jpg',
  },
  'Analista GEPOQ': {
    id: 'usr-analista-01',
    name: 'Rafael Almeida',
    email: 'rafael.almeida@corp.gov.br',
    role: 'Analista GEPOQ',
    jobTitle: 'Analista de Governança e Processos',
    department: 'Gerência de Processos e Qualidade (GEPOQ)',
    initials: 'RA',
    avatarUrl: '',
  },
  Administrador: {
    id: 'usr-admin-01',
    name: 'Carla Mendes',
    email: 'carla.mendes@corp.gov.br',
    role: 'Administrador',
    jobTitle: 'Gestora de Governança de TI',
    department: 'Gerência de Processos e Qualidade (GEPOQ)',
    initials: 'CM',
    avatarUrl: '',
  },
};

export const INITIAL_SUBMISSIONS: Submissao[] = [
  {
    id: 'sub-001',
    protocolo: 'GEPOQ-2026-004792',
    titulo: 'Normativo de Gestão de Mudanças em Produção',
    versao: '2.4',
    arquivo: {
      nome: 'NRM-TI-014_Gestao_Mudancas_v2.4.docx',
      tamanho: 1843200,
    },
    alteracoes:
      'Inclusão do fluxo de aprovação emergencial para janelas fora do expediente e atualização da matriz RACI do Comitê de Mudanças (CAB).',
    observacoes:
      'Revisão solicitada após auditoria interna de Q3 para alinhamento com ITIL 4.',
    dataEnvio: '24/11/2026 14:32',
    status: 'Em análise',
    solicitante: {
      nome: 'Mariana Costa',
      email: 'mariana.costa@corp.gov.br',
    },
    historico: [
      {
        quem: 'Mariana Costa (Autor)',
        quando: '24/11/2026 14:32',
        de: null,
        para: 'Enviado',
        comentario: 'Minuta encaminhada para revisão normativa após atualização da matriz RACI.',
      },
      {
        quem: 'Rafael Almeida (Analista GEPOQ)',
        quando: '25/11/2026 09:40',
        de: 'Enviado',
        para: 'Em análise',
        comentario: 'Arquivo .bpm recebido por e-mail. Iniciando validação de aderência BPMN e texto.',
      },
    ],
  },
  {
    id: 'sub-002',
    protocolo: 'GEPOQ-2026-004785',
    titulo: 'Normativo de Backup e Continuidade Operacional',
    versao: '1.2',
    arquivo: {
      nome: 'NRM-TI-022_Backup_Continuidade_v1.2.docx',
      tamanho: 1425408,
    },
    alteracoes:
      'Ajuste na periodicidade dos testes de restauração para ambientes críticos.',
    observacoes: 'Prioridade alta devido à janela de auditoria externa.',
    dataEnvio: '22/11/2026 11:10',
    status: 'Ajustes necessários',
    solicitante: {
      nome: 'Lucas Ferreira',
      email: 'lucas.ferreira@corp.gov.br',
    },
    historico: [
      {
        quem: 'Lucas Ferreira (Autor)',
        quando: '22/11/2026 11:10',
        de: null,
        para: 'Enviado',
        comentario: 'Solicitação de revisão registrada.',
      },
      {
        quem: 'Rafael Almeida (Analista GEPOQ)',
        quando: '23/11/2026 10:15',
        de: 'Enviado',
        para: 'Em análise',
        comentario: 'Análise técnica iniciada.',
      },
      {
        quem: 'Rafael Almeida (Analista GEPOQ)',
        quando: '24/11/2026 16:20',
        de: 'Em análise',
        para: 'Ajustes necessários',
        comentario:
          'Necessário detalhar o papel do responsável pela validação de restore na seção 4.3 e alinhar a raia correspondente no Bizagi.',
      },
    ],
  },
  {
    id: 'sub-003',
    protocolo: 'GEPOQ-2026-004758',
    titulo: 'Procedimento de Controle de Acessos Privilegiados',
    versao: '1.0',
    arquivo: {
      nome: 'POP-TI-029_Acessos_Privilegiados_v1.0.docx',
      tamanho: 942080,
    },
    alteracoes: '',
    observacoes:
      'Primeira publicação do normativo vinculada ao projeto de cofre de senhas.',
    dataEnvio: '18/11/2026 09:15',
    status: 'Conforme',
    solicitante: {
      nome: 'Mariana Costa',
      email: 'mariana.costa@corp.gov.br',
    },
    historico: [
      {
        quem: 'Mariana Costa (Autor)',
        quando: '18/11/2026 09:15',
        de: null,
        para: 'Enviado',
        comentario: 'Primeira versão enviada para avaliação.',
      },
      {
        quem: 'Rafael Almeida (Analista GEPOQ)',
        quando: '19/11/2026 08:50',
        de: 'Enviado',
        para: 'Em análise',
        comentario: 'Conferência documental e fluxo BPMN em andamento.',
      },
      {
        quem: 'Carla Mendes (Administrador)',
        quando: '20/11/2026 17:05',
        de: 'Em análise',
        para: 'Conforme',
        comentario: 'Normativo e modelo Bizagi aprovados sem ressalvas. Liberado para publicação.',
      },
    ],
  },
  {
    id: 'sub-004',
    protocolo: 'GEPOQ-2026-004740',
    titulo: 'Procedimento de Homologação de Fornecedores de Software',
    versao: '2.0',
    arquivo: {
      nome: 'POP-TI-018_Homologacao_Fornecedores_v2.0.docx',
      tamanho: 2150400,
    },
    alteracoes:
      'Inclusão de checklist obrigatório de conformidade com a LGPD na etapa de contratação.',
    observacoes: 'Validado previamente com a área jurídica.',
    dataEnvio: '15/11/2026 15:40',
    status: 'Enviado',
    solicitante: {
      nome: 'Fernanda Ribeiro',
      email: 'fernanda.ribeiro@corp.gov.br',
    },
    historico: [
      {
        quem: 'Fernanda Ribeiro (Autor)',
        quando: '15/11/2026 15:40',
        de: null,
        para: 'Enviado',
        comentario: 'Solicitação registrada para análise de atualização de versão.',
      },
    ],
  },
  {
    id: 'sub-005',
    protocolo: 'GEPOQ-2026-004711',
    titulo: 'Normativo de Gestão de Incidentes Críticos de TI',
    versao: '3.1',
    arquivo: {
      nome: 'NRM-TI-005_Incidentes_Criticos_v3.1.doc',
      tamanho: 3125760,
    },
    alteracoes:
      'Ajuste nos tempos de escalonamento para incidentes de severidade S1 e inclusão de comunicação obrigatória à Segurança da Informação.',
    observacoes: 'Aguardando validação final do modelo Bizagi enviado por e-mail.',
    dataEnvio: '05/11/2026 16:48',
    status: 'Conforme',
    solicitante: {
      nome: 'Mariana Costa',
      email: 'mariana.costa@corp.gov.br',
    },
    historico: [
      {
        quem: 'Mariana Costa (Autor)',
        quando: '05/11/2026 16:48',
        de: null,
        para: 'Enviado',
        comentario: 'Submissão de atualização de versão.',
      },
      {
        quem: 'Rafael Almeida (Analista GEPOQ)',
        quando: '07/11/2026 14:12',
        de: 'Enviado',
        para: 'Conforme',
        comentario: 'Alterações aderentes ao padrão GEPOQ.',
      },
    ],
  },
];

export function generateProtocolNumber(): string {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `GEPOQ-${year}-${randomDigits}`;
}

export function formatCurrentDateTimePtBr(): string {
  const now = new Date();
  const datePart = now.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const timePart = now.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${datePart} ${timePart}`;
}
