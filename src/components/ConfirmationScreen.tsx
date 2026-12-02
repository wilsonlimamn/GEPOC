import React, { useState } from 'react';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Divider,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined';
import CheckOutlinedIcon from '@mui/icons-material/CheckOutlined';
import MailOutlinedIcon from '@mui/icons-material/MailOutlined';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import FormatListBulletedOutlinedIcon from '@mui/icons-material/FormatListBulletedOutlined';
import { Submissao } from '../types/normativo';
import { formatFileSize } from '../utils/formatters';
import { useServices } from '../services/ServiceContext';

interface ConfirmationScreenProps {
  submissao: Submissao;
  onNewRequest: () => void;
  onViewRequests: () => void;
}

export default function ConfirmationScreen({
  submissao,
  onNewRequest,
  onViewRequests,
}: ConfirmationScreenProps) {
  const { notificacaoService } = useServices();
  const [copied, setCopied] = useState(false);
  const bizagiReminder = notificacaoService.obterLembreteBizagi();

  const handleCopyProtocol = async () => {
    try {
      await navigator.clipboard.writeText(submissao.protocolo);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Box>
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
              gap: 2.5,
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: '10px',
                  backgroundColor: '#F0FDF4',
                  border: '1px solid #BBF7D0',
                  color: '#15803D',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  mt: 0.25,
                }}
              >
                <CheckCircleOutlinedIcon />
              </Box>
              <Box>
                <Typography
                  variant="h5"
                  component="h1"
                  sx={{ fontWeight: 700, color: '#0F172A', mb: 0.5 }}
                >
                  Solicitação enviada com sucesso
                </Typography>
                <Typography variant="body2" sx={{ color: '#475569' }}>
                  Sua minuta de normativo foi registrada para análise da equipe GEPOQ.
                </Typography>
              </Box>
            </Box>

            <Box
              sx={{
                backgroundColor: '#F8FAFC',
                border: '1px solid #CBD5E1',
                borderRadius: '10px',
                px: 2,
                py: 1.5,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                flexShrink: 0,
              }}
            >
              <Box>
                <Typography
                  variant="caption"
                  sx={{ color: '#64748B', display: 'block', fontWeight: 500 }}
                >
                  Número de protocolo
                </Typography>
                <Typography
                  variant="h6"
                  sx={{
                    fontFamily: '"IBM Plex Mono", monospace',
                    fontVariantNumeric: 'tabular-nums',
                    fontWeight: 600,
                    fontSize: '1.05rem',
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
                  minHeight: 34,
                  px: 1.5,
                  borderColor: copied ? '#86EFAC' : '#CBD5E1',
                  backgroundColor: copied ? '#F0FDF4' : '#FFFFFF',
                  color: copied ? '#15803D' : '#334155',
                }}
              >
                {copied ? 'Copiado' : 'Copiar'}
              </Button>
            </Box>
          </Box>

          <Alert
            severity="warning"
            icon={<MailOutlinedIcon />}
            sx={{
              backgroundColor: '#FFFBEB',
              color: '#78350F',
              border: '1px solid #FDE68A',
              borderRadius: '10px',
              py: 1.5,
              px: 2,
              '& .MuiAlert-icon': {
                color: '#B45309',
              },
            }}
          >
            <AlertTitle sx={{ fontWeight: 700, color: '#78350F', mb: 0.5 }}>
              Próximo passo obrigatório
            </AlertTitle>
            <Typography variant="body1" sx={{ fontWeight: 600, color: '#78350F', mb: 0.5 }}>
              {bizagiReminder}
            </Typography>
            <Typography variant="body2" sx={{ color: '#92400E' }}>
              Informe o protocolo{' '}
              <Box
                component="span"
                sx={{
                  fontFamily: '"IBM Plex Mono", monospace',
                  fontVariantNumeric: 'tabular-nums',
                  fontWeight: 600,
                }}
              >
                {submissao.protocolo}
              </Box>{' '}
              no assunto da mensagem para vincular o diagrama do processo à sua solicitação.
            </Typography>
          </Alert>

          <Divider sx={{ borderColor: '#E2E8F0' }} />

          <Box>
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 600, color: '#0F172A', mb: 2 }}
            >
              Resumo da solicitação registrada
            </Typography>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                columnGap: 4,
                rowGap: 2.25,
              }}
            >
              <Box>
                <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                  Nome do normativo
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, color: '#0F172A', mt: 0.25 }}>
                  {submissao.titulo}
                </Typography>
              </Box>

              <Box>
                <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                  Número de versão
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    fontFamily: '"IBM Plex Mono", monospace',
                    fontVariantNumeric: 'tabular-nums',
                    fontWeight: 600,
                    color: '#0F172A',
                    mt: 0.25,
                  }}
                >
                  {submissao.versao}
                </Typography>
              </Box>

              <Box>
                <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                  Minuta do normativo
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500, color: '#0F172A', mt: 0.25 }}>
                  {submissao.arquivo.nome}{' '}
                  <Box
                    component="span"
                    sx={{ color: '#64748B', fontVariantNumeric: 'tabular-nums' }}
                  >
                    ({formatFileSize(submissao.arquivo.tamanho)})
                  </Box>
                </Typography>
              </Box>

              <Box>
                <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                  Data de envio e solicitante
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ color: '#0F172A', mt: 0.25, fontVariantNumeric: 'tabular-nums' }}
                >
                  {submissao.dataEnvio} · {submissao.solicitante.nome} ({submissao.solicitante.email})
                </Typography>
              </Box>

              <Box sx={{ gridColumn: { sm: '1 / -1' } }}>
                <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                  Principais alterações (atualização de versão)
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: submissao.alteracoes ? '#0F172A' : '#64748B',
                    mt: 0.25,
                    whiteSpace: 'pre-line',
                  }}
                >
                  {submissao.alteracoes || 'Não informado'}
                </Typography>
              </Box>

              <Box sx={{ gridColumn: { sm: '1 / -1' } }}>
                <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                  Observações para a análise
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    color: submissao.observacoes ? '#0F172A' : '#64748B',
                    mt: 0.25,
                    whiteSpace: 'pre-line',
                  }}
                >
                  {submissao.observacoes || 'Não informado'}
                </Typography>
              </Box>
            </Box>
          </Box>

          <Divider sx={{ borderColor: '#E2E8F0' }} />

          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'stretch', sm: 'center' },
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Button
              variant="outlined"
              startIcon={<FormatListBulletedOutlinedIcon />}
              onClick={onViewRequests}
              sx={{ borderColor: '#CBD5E1', color: '#334155' }}
            >
              Ver minhas solicitações
            </Button>

            <Button
              variant="contained"
              color="primary"
              startIcon={<AddOutlinedIcon />}
              onClick={onNewRequest}
            >
              Nova solicitação de revisão
            </Button>
          </Box>
        </Stack>
      </Paper>
    </Box>
  );
}
