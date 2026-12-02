export interface SharePointConfig {
  siteUrl: string;
  listName: string;
  listRelativeUrl: string;
  columns: {
    id: string;
    titulo: string;
    versao: string;
    alteracoes: string;
    observacoes: string;
    status: string;
    protocolo: string;
    historicoJson: string;
    arquivoTamanho: string;
    ultimoStatusNotificado: string;
    notificadoGepoq: string;
    dataEnvio: string;
    solicitante: string;
    anexos: string;
  };
}

export const SHAREPOINT_CONFIG: SharePointConfig = {
  siteUrl: 'https://banparanetcombr.sharepoint.com/sites/SGGOV',
  listName: 'RevisoesNormativo_wilson',
  listRelativeUrl: '/sites/SGGOV/Lists/RevisoesNormativo_wilson',
  columns: {
    id: 'Id',
    titulo: 'Title',
    versao: 'Versao',
    alteracoes: 'Alteracoes',
    observacoes: 'Observacoes',
    status: 'Status',
    protocolo: 'Protocolo',
    historicoJson: 'HistoricoJson',
    arquivoTamanho: 'ArquivoTamanho',
    ultimoStatusNotificado: 'UltimoStatusNotificado',
    notificadoGepoq: 'NotificadoGEPOQ',
    dataEnvio: 'Created',
    solicitante: 'Author',
    anexos: 'AttachmentFiles',
  },
};
