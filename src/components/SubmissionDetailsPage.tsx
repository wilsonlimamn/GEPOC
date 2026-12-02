import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Divider,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import MailOutlinedIcon from '@mui/icons-material/MailOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import { StatusSubmissao, Submissao, Usuario } from '../types/normativo';
import { formatFileSize } from '../utils/formatters';
import { STATUS_META } from '../data/statusMeta';
import { useServices } from '../services/ServiceContext';
import StatusUpdateDialog from './StatusUpdateDialog';

interface SubmissionDetailsPageProps {
  submissaoId: string;
  currentUser: Usuario;
  backLabel: string;
  onBack: () => void;
  onDataChanged: () => void;
}

export default function SubmissionDetailsPage({
  submissaoId,
  currentUser,
  backLabel,
  onBack,
  onDataChanged,
}: SubmissionDetailsPageProps) {
  const { normativoService, notificacaoService } = useServices();
  const [submissao, setSubmissao] = useState<Submissao | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);

  const canEditStatus =
    currentUser.role === 'Analista GEPOQ' || currentUser.role === 'Administrador';
  const bizagiReminder = notificacaoService.obterLembreteBizagi();

  const loadSubmissao = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const data = await normativoService.obterPorId(submissaoId);
      if (!data) {
        setErrorMessage('Solicitação não encontrada.');
      } else if (
        currentUser.role === 'Autor' &&
        data.solicitante.email !== currentUser.email
      ) {
        setErrorMessage('Você não tem permissão para visualizar esta solicitação.');
        setSubmissao(null);
      } else {
        setSubmissao(data);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Erro ao carregar detalhes da solicitação.'
      );
    } finally {
      setLoading(false);
    }
  }, [normativoService, submissaoId, currentUser.role, currentUser.email]);

  useEffect(() => {
    void loadSubmissao();
  }, [loadSubmissao]);

  const handleConfirmStatusUpdate = async (
    targetId: string,
    novoStatus: StatusSubmissao,
    comentario: string
  ) => {
    const updated = await normativoService.atualizarStatus({
      submissaoId: targetId,
      novoStatus,
      comentario,
      responsavel: currentUser,
    });
    await notificacaoService.notificarAlteracaoStatus(updated, comentario);
    setSubmissao(updated);
    onDataChanged();
  };

  const handleCopyProtocol = async () => {
    if (!submissao) return;
    try {
      await navigator.clipboard.writeText(submissao.protocolo);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return (
      <Paper
        sx={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          p: { xs: 2.5, sm: 4 },
        }}
      >
        <Skeleton width={220} height={32} sx={{ mb: 2 }} />
        <Skeleton height={80} sx={{ mb: 2 }} />
        <Skeleton height={160} />
      </Paper>
    );
  }

  if (errorMessage || !submissao) {
    return (
      <Box>
        <Button
          variant="text"
          startIcon={<ArrowBackOutlinedIcon />}
          onClick={onBack}
          sx={{ px: 1, ml: -1, mb: 2, color: '#475569' }}
        >
          {backLabel}
        </Button>
        <Alert severity="error" sx={{ border: '1px solid #FECACA' }}>
          {errorMessage || 'Solicitação não encontrada.'}
        </Alert>
      </Box>
    );
  }

  const statusInfo = STATUS_META[submissao.status];

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Button
          variant="text"
          startIcon={<ArrowBackOutlinedIcon />}
          onClick={onBack}
          sx={{
            px: 1,
            ml: -1,
            mb: 1.5,
            minHeight: 36,
            color: '#475569',
            '&:hover': {
              backgroundColor: '#F1F5F9',
              color: '#0F172A',
            },
          }}
        >
          {backLabel}
        </Button>

        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="h4"
              component="h1"
              sx={{
                fontSize: { xs: '1.375rem', sm: '1.65rem' },
                fontWeight: 700,
                color: '#0F172A',
                mb: 0.5,
              }}
            >
              Detalhes da Solicitação
            </Typography>
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 1.25,
                color: '#475569',
                fontSize: '0.875rem',
              }}
            >
              <Box
                component="span"
                sx={{
                  fontFamily: '"IBM Plex Mono", monospace',
                  fontVariantNumeric: 'tabular-nums',
                  fontWeight: 600,
                  color: '#0F172A',
                }}
              >
                {submissao.protocolo}
              </Box>
              <span aria-hidden="true">·</span>
              <Box component="span" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                Enviado em {submissao.dataEnvio}
              </Box>
              <span aria-hidden="true">·</span>
              <span>
                Solicitante: {submissao.solicitante.nome} ({submissao.solicitante.email})
              </span>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                px: 1.75,
                py: 1,
                borderRadius: '8px',
                backgroundColor: statusInfo.bgColor,
                border: `1px solid ${statusInfo.borderColor}`,
                color: statusInfo.color,
                fontWeight: 600,
                fontSize: '0.875rem',
                flexShrink: 0,
                whiteSpace: 'nowrap',
              }}
            >
              {statusInfo.icon}
              <span>{submissao.status}</span>
            </Box>

            {canEditStatus && (
              <Button
                variant="contained"
                color="primary"
                startIcon={<EditOutlinedIcon />}
                onClick={() => setStatusDialogOpen(true)}
              >
                Alterar status
              </Button>
            )}
          </Box>
        </Box>
      </Box>

      <Paper
        sx={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          p: { xs: 2.5, sm: 4 },
        }}
      >
        <Stack spacing={3.5}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
              gap: 2,
              pb: 2.5,
              borderBottom: '1px solid #E2E8F0',
            }}
          >
            <Box>
              <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mb: 0.25 }}>
                Número de protocolo
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  fontFamily: '"IBM Plex Mono", monospace',
                  fontVariantNumeric: 'tabular-nums',
                  fontWeight: 600,
                  color: '#0F172A',
                }}
              >
                {submissao.protocolo}
              </Typography>
            </Box>

            <Button
              size="small"
              variant="outlined"
              onClick={handleCopyProtocol}
              startIcon={
                copied ? (
                  <CheckOutlinedIcon fontSize="small" />
                ) : (
                  <ContentCopyOutlinedIcon fontSize="small" />
                )
              }
              sx={{
                minHeight: 36,
                borderColor: copied ? '#86EFAC' : '#CBD5E1',
                backgroundColor: copied ? '#F0FDF4' : '#FFFFFF',
                color: copied ? '#15803D' : '#334155',
              }}
            >
              {copied ? 'Protocolo copiado' : 'Copiar protocolo'}
            </Button>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr' },
              columnGap: 4,
              rowGap: 3,
            }}
          >
            <Box>
              <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mb: 0.5 }}>
                1. Nome do normativo
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600, color: '#0F172A' }}>
                {submissao.titulo}
              </Typography>
            </Box>

            <Box>
              <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mb: 0.5 }}>
                2. Número de versão
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  fontFamily: '"IBM Plex Mono", monospace',
                  fontVariantNumeric: 'tabular-nums',
                  fontWeight: 600,
                  color: '#0F172A',
                }}
              >
                {submissao.versao}
              </Typography>
            </Box>

            <Box>
              <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mb: 0.5 }}>
                Data de envio
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: '#0F172A', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}
              >
                {submissao.dataEnvio}
              </Typography>
            </Box>

            <Box>
              <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mb: 0.5 }}>
                Solicitante
              </Typography>
              <Typography variant="body2" sx={{ color: '#0F172A', fontWeight: 500 }}>
                {submissao.solicitante.nome}
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748B' }}>
                {submissao.solicitante.email}
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ borderColor: '#E2E8F0' }} />

          <Box>
            <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mb: 1 }}>
              3. Minuta do Normativo (arquivo anexado)
            </Typography>
            <Box
              sx={{
                border: '1px solid #E2E8F0',
                backgroundColor: '#F8FAFC',
                borderRadius: '10px',
                p: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: { xs: 'wrap', sm: 'nowrap' },
                gap: 2,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.75, minWidth: 0 }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: '8px',
                    backgroundColor: '#EFF6FF',
                    color: '#1D4ED8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <DescriptionOutlinedIcon fontSize="small" />
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 600, color: '#0F172A', wordBreak: 'break-word' }}
                  >
                    {submissao.arquivo.nome}
                  </Typography>
                  {submissao.arquivo.tamanho > 0 && (
                    <Typography
                      variant="caption"
                      sx={{ color: '#64748B', fontVariantNumeric: 'tabular-nums' }}
                    >
                      Tamanho: {formatFileSize(submissao.arquivo.tamanho)}
                    </Typography>
                  )}
                </Box>
              </Box>

              {submissao.arquivo.url &&
                !/^\s*(javascript|vbscript|data):/i.test(submissao.arquivo.url) && (
                  <Button
                    component="a"
                    href={submissao.arquivo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="outlined"
                    size="small"
                    startIcon={<DownloadOutlinedIcon fontSize="small" />}
                    sx={{
                      minHeight: 36,
                      borderColor: '#CBD5E1',
                      color: '#1D4ED8',
                      backgroundColor: '#FFFFFF',
                      flexShrink: 0,
                      '&:hover': {
                        borderColor: '#1D4ED8',
                        backgroundColor: '#EFF6FF',
                      },
                    }}
                  >
                    Baixar minuta
                  </Button>
                )}
            </Box>
          </Box>

          <Divider sx={{ borderColor: '#E2E8F0' }} />

          <Stack spacing={2.5}>
            <Box>
              <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mb: 0.5 }}>
                4. Principais alterações (se for atualização de versão)
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: submissao.alteracoes ? '#0F172A' : '#64748B',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-line',
                }}
              >
                {submissao.alteracoes || 'Não informado nesta solicitação.'}
              </Typography>
            </Box>

            <Box>
              <Typography variant="caption" sx={{ color: '#64748B', display: 'block', mb: 0.5 }}>
                5. Observações para a análise
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: submissao.observacoes ? '#0F172A' : '#64748B',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-line',
                }}
              >
                {submissao.observacoes || 'Não informado nesta solicitação.'}
              </Typography>
            </Box>
          </Stack>

          <Divider sx={{ borderColor: '#E2E8F0' }} />

          <Box>
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 600, color: '#0F172A', mb: 0.5 }}
            >
              Histórico de alterações de status
            </Typography>
            <Typography variant="body2" sx={{ color: '#64748B', mb: 2.5 }}>
              Registro completo de quem alterou, data e horário, transição de status (de/para) e comentários.
            </Typography>

            <Stack spacing={2} divider={<Divider sx={{ borderColor: '#F1F5F9' }} />}>
              {submissao.historico.map((entry, idx) => {
                const toMeta = STATUS_META[entry.para];
                const fromMeta = entry.de ? STATUS_META[entry.de] : null;
                return (
                  <Box key={`${entry.quando}-${idx}`} sx={{ py: 0.5 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1,
                        mb: 0.75,
                      }}
                    >
                      <Box
                        sx={{
                          display: 'inline-flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          gap: 0.75,
                          fontSize: '0.875rem',
                          fontWeight: 600,
                        }}
                      >
                        {entry.de && fromMeta ? (
                          <>
                            <Box
                              component="span"
                              sx={{ color: fromMeta.color }}
                            >
                              {entry.de}
                            </Box>
                            <ArrowForwardOutlinedIcon
                              sx={{ fontSize: 15, color: '#94A3B8' }}
                            />
                          </>
                        ) : (
                          <Box component="span" sx={{ color: '#64748B', fontWeight: 500 }}>
                            Registro inicial:
                          </Box>
                        )}
                        <Box
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 0.5,
                            color: toMeta.color,
                          }}
                        >
                          {toMeta.icon}
                          <span>{entry.para}</span>
                        </Box>
                      </Box>

                      <Box
                        sx={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          alignItems: 'center',
                          gap: 1,
                          fontSize: '0.8125rem',
                          color: '#64748B',
                        }}
                      >
                        <Box component="span" sx={{ fontWeight: 600, color: '#334155' }}>
                          {entry.quem}
                        </Box>
                        <span aria-hidden="true">·</span>
                        <Box component="span" sx={{ fontVariantNumeric: 'tabular-nums' }}>
                          {entry.quando}
                        </Box>
                      </Box>
                    </Box>

                    <Typography
                      variant="body2"
                      sx={{ color: '#334155', lineHeight: 1.6, whiteSpace: 'pre-line' }}
                    >
                      {entry.comentario}
                    </Typography>
                  </Box>
                );
              })}
            </Stack>
          </Box>

          <Alert
            severity="warning"
            icon={<MailOutlinedIcon />}
            sx={{
              backgroundColor: '#FFFBEB',
              color: '#78350F',
              border: '1px solid #FDE68A',
              borderRadius: '10px',
            }}
          >
            <AlertTitle sx={{ fontWeight: 700, color: '#78350F', mb: 0.25 }}>
              Lembrete de envio complementar
            </AlertTitle>
            {bizagiReminder} informando o protocolo{' '}
            <Box
              component="span"
              sx={{
                fontFamily: '"IBM Plex Mono", monospace',
                fontVariantNumeric: 'tabular-nums',
                fontWeight: 600,
              }}
            >
              {submissao.protocolo}
            </Box>
            .
          </Alert>
        </Stack>
      </Paper>

      {canEditStatus && (
        <StatusUpdateDialog
          open={statusDialogOpen}
          submissao={submissao}
          currentUser={currentUser}
          onClose={() => setStatusDialogOpen(false)}
          onConfirm={handleConfirmStatusUpdate}
        />
      )}
    </Box>
  );
}
