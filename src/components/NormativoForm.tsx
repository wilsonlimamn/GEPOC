import React, { useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Divider,
  FormHelperText,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import DeleteOutlinedIcon from '@mui/icons-material/DeleteOutlined';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import RestartAltOutlinedIcon from '@mui/icons-material/RestartAltOutlined';
import { Submissao, Usuario } from '../types/normativo';
import { formatFileSize } from '../utils/formatters';
import { useServices } from '../services/ServiceContext';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ACCEPTED_EXTENSIONS = ['.doc', '.docx'];

interface NormativoFormProps {
  currentUser: Usuario;
  onSubmitted: (submissao: Submissao) => void;
}

interface FormErrors {
  titulo?: string;
  versao?: string;
  arquivo?: string;
}

export default function NormativoForm({ currentUser, onSubmitted }: NormativoFormProps) {
  const { normativoService, notificacaoService } = useServices();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [titulo, setTitulo] = useState('');
  const [versao, setVersao] = useState('');
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [alteracoes, setAlteracoes] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateFile = (candidate: File | null): string | undefined => {
    if (!candidate) {
      return 'Anexe a minuta do normativo em formato .doc ou .docx.';
    }
    const lowerName = candidate.name.toLowerCase();
    const hasValidExtension = ACCEPTED_EXTENSIONS.some((ext) =>
      lowerName.endsWith(ext)
    );
    if (!hasValidExtension) {
      return 'Formato inválido. Envie apenas um arquivo Word (.doc ou .docx).';
    }
    if (candidate.size > MAX_FILE_SIZE_BYTES) {
      return `O arquivo excede o limite de 10 MB (${formatFileSize(candidate.size)}).`;
    }
    if (candidate.size === 0) {
      return 'O arquivo selecionado está vazio.';
    }
    return undefined;
  };

  const validateForm = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!titulo.trim()) {
      nextErrors.titulo = 'Informe o nome do normativo.';
    }
    if (!versao.trim()) {
      nextErrors.versao = 'Informe o número da versão.';
    }
    const fileError = validateFile(arquivo);
    if (fileError) {
      nextErrors.arquivo = fileError;
    }
    return nextErrors;
  };

  const handleFileSelection = (selectedFile: File | null) => {
    if (!selectedFile) return;
    const fileError = validateFile(selectedFile);
    if (fileError) {
      setArquivo(null);
      setErrors((prev) => ({ ...prev, arquivo: fileError }));
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }
    setArquivo(selectedFile);
    setErrors((prev) => ({ ...prev, arquivo: undefined }));
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] ?? null;
    handleFileSelection(selected);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0] ?? null;
    handleFileSelection(droppedFile);
  };

  const handleRemoveFile = () => {
    setArquivo(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (submitAttempted) {
      setErrors((prev) => ({
        ...prev,
        arquivo: 'Anexe a minuta do normativo em formato .doc ou .docx.',
      }));
    } else {
      setErrors((prev) => ({ ...prev, arquivo: undefined }));
    }
  };

  const handleReset = () => {
    setTitulo('');
    setVersao('');
    setArquivo(null);
    setAlteracoes('');
    setObservacoes('');
    setErrors({});
    setSubmitError('');
    setSubmitAttempted(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);
    setSubmitError('');

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0 || !arquivo) {
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await normativoService.criarSolicitacao({
        values: {
          titulo: titulo.trim(),
          versao: versao.trim(),
          arquivo,
          alteracoes: alteracoes.trim(),
          observacoes: observacoes.trim(),
        },
        solicitante: currentUser,
      });
      await notificacaoService.notificarEnvioNormativo(created);
      onSubmitted(created);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Não foi possível registrar a solicitação. Tente novamente.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasErrors = Boolean(errors.titulo || errors.versao || errors.arquivo);

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography
          variant="h4"
          component="h1"
          sx={{
            fontSize: { xs: '1.5rem', sm: '1.75rem' },
            fontWeight: 700,
            color: '#0F172A',
            mb: 0.75,
          }}
        >
          Revisão de Normativo de Processo de TI
        </Typography>
        <Typography variant="body1" sx={{ color: '#475569', maxWidth: 720 }}>
          Preencha os dados da minuta para encaminhamento à equipe de Governança, Processos e
          Qualidade (GEPOQ). Os campos marcados com asterisco (*) são obrigatórios.
        </Typography>
      </Box>

      <Paper
        component="form"
        onSubmit={handleSubmit}
        noValidate
        sx={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          p: { xs: 2.5, sm: 4 },
        }}
      >
        {submitAttempted && hasErrors && (
          <Alert severity="error" sx={{ mb: 3, border: '1px solid #FECACA' }}>
            Verifique os campos obrigatórios destacados abaixo antes de enviar a solicitação.
          </Alert>
        )}

        {submitError && (
          <Alert severity="error" sx={{ mb: 3, border: '1px solid #FECACA' }}>
            {submitError}
          </Alert>
        )}

        <Stack spacing={3.5}>
          <Box>
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 600, color: '#0F172A', mb: 0.5 }}
            >
              1. Identificação do Normativo
            </Typography>
            <Typography variant="body2" sx={{ color: '#64748B', mb: 2.5 }}>
              Informe o título oficial e a versão proposta da minuta em revisão.
            </Typography>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr' },
                gap: 2.5,
              }}
            >
              <TextField
                id="normative-name"
                label="Nome do normativo *"
                placeholder="Ex.: Normativo de Gestão de Mudanças em Produção"
                value={titulo}
                onChange={(e) => {
                  setTitulo(e.target.value);
                  if (errors.titulo && e.target.value.trim()) {
                    setErrors((prev) => ({ ...prev, titulo: undefined }));
                  }
                }}
                error={Boolean(errors.titulo)}
                helperText={
                  errors.titulo || 'Título completo do normativo ou procedimento de TI'
                }
                disabled={isSubmitting}
                fullWidth
                required
              />

              <TextField
                id="version-number"
                label="Número de versão *"
                placeholder="Ex.: 2.1"
                value={versao}
                onChange={(e) => {
                  setVersao(e.target.value);
                  if (errors.versao && e.target.value.trim()) {
                    setErrors((prev) => ({ ...prev, versao: undefined }));
                  }
                }}
                error={Boolean(errors.versao)}
                helperText={errors.versao || 'Ex.: 1.0, 2.1, 3.0'}
                slotProps={{
                  htmlInput: {
                    style: { fontFamily: '"IBM Plex Mono", monospace' },
                  },
                }}
                disabled={isSubmitting}
                fullWidth
                required
              />
            </Box>
          </Box>

          <Divider sx={{ borderColor: '#E2E8F0' }} />

          <Box>
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 600, color: '#0F172A', mb: 0.5 }}
            >
              2. Minuta do Normativo *
            </Typography>
            <Typography variant="body2" sx={{ color: '#64748B', mb: 2 }}>
              Anexe exatamente 1 arquivo Word (.doc ou .docx) com tamanho máximo de 10 MB.
            </Typography>

            <input
              ref={fileInputRef}
              id="minuta-file-input"
              type="file"
              accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileInputChange}
              style={{ display: 'none' }}
            />

            {!arquivo ? (
              <Box
                role="button"
                tabIndex={0}
                aria-label="Selecionar ou arrastar arquivo Word .doc ou .docx"
                onClick={() => !isSubmitting && fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (!isSubmitting && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                sx={{
                  border: `1.5px dashed ${
                    errors.arquivo ? '#B91C1C' : isDragging ? '#1D4ED8' : '#CBD5E1'
                  }`,
                  backgroundColor: errors.arquivo
                    ? '#FEF2F2'
                    : isDragging
                    ? '#EFF6FF'
                    : '#F8FAFC',
                  borderRadius: '10px',
                  py: 4,
                  px: 3,
                  textAlign: 'center',
                  cursor: isSubmitting ? 'not-allowed' : 'pointer',
                  transition: 'background-color 150ms ease, border-color 150ms ease',
                  '&:hover': {
                    borderColor: errors.arquivo ? '#B91C1C' : '#1D4ED8',
                    backgroundColor: errors.arquivo ? '#FEF2F2' : '#F1F5F9',
                  },
                  '&:focus-visible': {
                    outline: '2px solid #1D4ED8',
                    outlineOffset: '2px',
                  },
                }}
              >
                <UploadFileOutlinedIcon
                  sx={{
                    fontSize: 36,
                    color: errors.arquivo ? '#B91C1C' : '#1D4ED8',
                    mb: 1,
                  }}
                />
                <Typography
                  variant="body1"
                  sx={{ fontWeight: 600, color: '#0F172A', mb: 0.5 }}
                >
                  Clique para selecionar ou arraste o arquivo aqui
                </Typography>
                <Typography variant="body2" sx={{ color: '#64748B' }}>
                  Formatos aceitos: .doc e .docx · Tamanho máximo: 10 MB · 1 arquivo
                </Typography>
              </Box>
            ) : (
              <Box
                sx={{
                  border: '1px solid #CBD5E1',
                  backgroundColor: '#F8FAFC',
                  borderRadius: '10px',
                  p: 2,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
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
                      noWrap
                      sx={{ fontWeight: 600, color: '#0F172A' }}
                    >
                      {arquivo.name}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        color: '#475569',
                        display: 'block',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {formatFileSize(arquivo.size)} · Arquivo Word validado
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
                  <Button
                    size="small"
                    variant="outlined"
                    disabled={isSubmitting}
                    onClick={() => fileInputRef.current?.click()}
                    sx={{
                      minHeight: 34,
                      px: 1.5,
                      borderColor: '#CBD5E1',
                      color: '#334155',
                    }}
                  >
                    Substituir
                  </Button>
                  <IconButton
                    aria-label="Remover arquivo selecionado"
                    disabled={isSubmitting}
                    onClick={handleRemoveFile}
                    size="small"
                    sx={{
                      color: '#64748B',
                      '&:hover': { color: '#B91C1C', backgroundColor: '#FEF2F2' },
                    }}
                  >
                    <DeleteOutlinedIcon fontSize="small" />
                  </IconButton>
                </Box>
              </Box>
            )}

            {errors.arquivo && (
              <FormHelperText error sx={{ mt: 1, mx: 0.5, fontSize: '0.8125rem' }}>
                {errors.arquivo}
              </FormHelperText>
            )}
          </Box>

          <Divider sx={{ borderColor: '#E2E8F0' }} />

          <Box>
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 600, color: '#0F172A', mb: 0.5 }}
            >
              3. Detalhes para Análise (Opcional)
            </Typography>
            <Typography variant="body2" sx={{ color: '#64748B', mb: 2.5 }}>
              Forneça contexto adicional para agilizar a avaliação da equipe GEPOQ.
            </Typography>

            <Stack spacing={2.5}>
              <TextField
                id="main-changes"
                label="Principais alterações, se for atualização de versão (opcional)"
                placeholder="Descreva os tópicos modificados, incluídos ou removidos em relação à versão anterior..."
                value={alteracoes}
                onChange={(e) => setAlteracoes(e.target.value)}
                disabled={isSubmitting}
                multiline
                rows={3}
                fullWidth
              />

              <TextField
                id="observations"
                label="Observações para a análise (opcional)"
                placeholder="Informe prazos regulatórios, áreas envolvidas, dependências ou observações gerais..."
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                disabled={isSubmitting}
                multiline
                rows={3}
                fullWidth
              />
            </Stack>
          </Box>

          <Divider sx={{ borderColor: '#E2E8F0' }} />

          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column-reverse', sm: 'row' },
              alignItems: { xs: 'stretch', sm: 'center' },
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Button
              type="button"
              variant="text"
              color="secondary"
              startIcon={<RestartAltOutlinedIcon />}
              disabled={isSubmitting}
              onClick={handleReset}
              sx={{ color: '#475569' }}
            >
              Limpar formulário
            </Button>

            <Button
              type="submit"
              variant="contained"
              color="primary"
              size="large"
              disabled={isSubmitting}
              endIcon={<SendOutlinedIcon />}
              sx={{ minWidth: 168 }}
            >
              {isSubmitting ? 'Enviando...' : 'Enviar'}
            </Button>
          </Box>
        </Stack>
      </Paper>
    </Box>
  );
}
