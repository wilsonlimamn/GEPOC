import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { StatusSubmissao, Submissao, Usuario } from '../types/normativo';
import { ALL_SUBMISSION_STATUSES, STATUS_META } from '../data/statusMeta';

interface StatusUpdateDialogProps {
  open: boolean;
  submissao: Submissao | null;
  currentUser: Usuario;
  onClose: () => void;
  onConfirm: (
    submissaoId: string,
    novoStatus: StatusSubmissao,
    comentario: string
  ) => Promise<void> | void;
}

export default function StatusUpdateDialog({
  open,
  submissao,
  currentUser,
  onClose,
  onConfirm,
}: StatusUpdateDialogProps) {
  const [status, setStatus] = useState<StatusSubmissao>('Em análise');
  const [comentario, setComentario] = useState('');
  const [comentarioError, setComentarioError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open && submissao) {
      setStatus(submissao.status);
      setComentario('');
      setComentarioError('');
      setSaving(false);
    }
  }, [open, submissao]);

  if (!submissao) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comentario.trim()) {
      setComentarioError('Informe um comentário para registrar a alteração no histórico.');
      return;
    }
    setSaving(true);
    try {
      await onConfirm(submissao.id, status, comentario.trim());
      onClose();
    } catch (err) {
      setComentarioError(
        err instanceof Error ? err.message : 'Erro ao atualizar o status.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          sx: {
            borderRadius: '12px',
            border: '1px solid #E2E8F0',
          },
        },
      }}
    >
      <Box component="form" onSubmit={handleSubmit} noValidate>
        <DialogTitle sx={{ pb: 1.5 }}>
          <Typography
            variant="caption"
            sx={{
              fontFamily: '"IBM Plex Mono", monospace',
              fontVariantNumeric: 'tabular-nums',
              color: '#1D4ED8',
              fontWeight: 600,
              display: 'block',
              mb: 0.5,
            }}
          >
            {submissao.protocolo} · Versão {submissao.versao}
          </Typography>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#0F172A' }}>
            Alterar status da solicitação
          </Typography>
        </DialogTitle>

        <Divider />

        <DialogContent sx={{ py: 2.5 }}>
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                Normativo
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, color: '#0F172A', mt: 0.25 }}>
                {submissao.titulo}
              </Typography>
            </Box>

            <FormControl fullWidth required>
              <InputLabel id="new-status-label">Novo status</InputLabel>
              <Select
                labelId="new-status-label"
                id="new-status-select"
                value={status}
                label="Novo status"
                onChange={(e) => setStatus(e.target.value as StatusSubmissao)}
              >
                {ALL_SUBMISSION_STATUSES.map((opt) => {
                  const meta = STATUS_META[opt];
                  return (
                    <MenuItem key={opt} value={opt}>
                      <Box
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 1,
                          color: meta.color,
                          fontWeight: 600,
                        }}
                      >
                        {meta.icon}
                        <span>{opt}</span>
                      </Box>
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>

            <TextField
              id="status-comment"
              label="Comentário *"
              placeholder="Descreva o parecer técnico, motivo da mudança de status ou ajustes solicitados..."
              value={comentario}
              onChange={(e) => {
                setComentario(e.target.value);
                if (comentarioError && e.target.value.trim()) {
                  setComentarioError('');
                }
              }}
              error={Boolean(comentarioError)}
              helperText={
                comentarioError ||
                `Transição de "${submissao.status}" para "${status}" será registrada por ${currentUser.name} (${currentUser.role}).`
              }
              multiline
              rows={3}
              fullWidth
              required
            />
          </Stack>
        </DialogContent>

        <Divider />

        <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
          <Button
            variant="outlined"
            disabled={saving}
            onClick={onClose}
            sx={{ borderColor: '#CBD5E1', color: '#334155' }}
          >
            Cancelar
          </Button>
          <Button type="submit" variant="contained" color="primary" disabled={saving}>
            {saving ? 'Salvando...' : 'Salvar alteração'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
