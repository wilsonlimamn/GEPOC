import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import SearchOutlinedIcon from '@mui/icons-material/SearchOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import { StatusSubmissao, Submissao, Usuario } from '../types/normativo';
import { ALL_SUBMISSION_STATUSES, STATUS_META } from '../data/statusMeta';
import { useServices } from '../services/ServiceContext';
import { useNavigation } from '../navigation/NavigationContext';
import StatusUpdateDialog from './StatusUpdateDialog';

interface AnalysisPanelProps {
  currentUser: Usuario;
  refreshKey?: number;
  onDataChanged: () => void;
}

type StatusFilter = 'Todos' | StatusSubmissao;

export default function AnalysisPanel({
  currentUser,
  refreshKey = 0,
  onDataChanged,
}: AnalysisPanelProps) {
  const { normativoService, notificacaoService } = useServices();
  const { openDetails } = useNavigation();
  const [submissoes, setSubmissoes] = useState<Submissao[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [nameFilter, setNameFilter] = useState('');
  const [versionFilter, setVersionFilter] = useState('');
  const [authorFilter, setAuthorFilter] = useState('Todos');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Todos');
  const [editingSubmissao, setEditingSubmissao] = useState<Submissao | null>(null);

  const loadAllSubmissions = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const data = await normativoService.listarTodas();
      setSubmissoes(data);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Erro ao carregar a fila de solicitações.'
      );
    } finally {
      setLoading(false);
    }
  }, [normativoService]);

  useEffect(() => {
    void loadAllSubmissions();
  }, [loadAllSubmissions, refreshKey]);

  const handleConfirmStatusUpdate = async (
    submissaoId: string,
    novoStatus: StatusSubmissao,
    comentario: string
  ) => {
    const updated = await normativoService.atualizarStatus({
      submissaoId,
      novoStatus,
      comentario,
      responsavel: currentUser,
    });
    await notificacaoService.notificarAlteracaoStatus(updated, comentario);
    await loadAllSubmissions();
    onDataChanged();
  };

  const uniqueAuthors = useMemo(() => {
    const names = Array.from(new Set(submissoes.map((item) => item.solicitante.nome)));
    return names.sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [submissoes]);

  const filteredSubmissions = useMemo(() => {
    const nameQuery = nameFilter.trim().toLowerCase();
    const versionQuery = versionFilter.trim().toLowerCase();

    return submissoes.filter((item) => {
      const matchesName =
        !nameQuery || item.titulo.toLowerCase().includes(nameQuery);
      const matchesVersion =
        !versionQuery || item.versao.toLowerCase().includes(versionQuery);
      const matchesAuthor =
        authorFilter === 'Todos' || item.solicitante.nome === authorFilter;
      const matchesStatus =
        statusFilter === 'Todos' || item.status === statusFilter;

      return matchesName && matchesVersion && matchesAuthor && matchesStatus;
    });
  }, [submissoes, nameFilter, versionFilter, authorFilter, statusFilter]);

  const hasActiveFilters =
    Boolean(nameFilter.trim()) ||
    Boolean(versionFilter.trim()) ||
    authorFilter !== 'Todos' ||
    statusFilter !== 'Todos';

  const handleClearFilters = () => {
    setNameFilter('');
    setVersionFilter('');
    setAuthorFilter('Todos');
    setStatusFilter('Todos');
  };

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
            mb: 0.5,
          }}
        >
          Painel de análise
        </Typography>
        <Typography variant="body2" sx={{ color: '#475569' }}>
          Visão consolidada de todas as solicitações recebidas no Portal GEPOQ para avaliação técnica e atualização de status.
        </Typography>
      </Box>

      {errorMessage && (
        <Alert
          severity="error"
          sx={{ mb: 3, border: '1px solid #FECACA' }}
          action={
            <Button color="inherit" size="small" onClick={() => void loadAllSubmissions()}>
              Tentar novamente
            </Button>
          }
        >
          {errorMessage}
        </Alert>
      )}

      <Paper
        sx={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            p: 2.5,
            borderBottom: '1px solid #E2E8F0',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: '1fr 1fr',
                lg: '2fr 1fr 1.5fr 1.5fr',
              },
              gap: 2,
            }}
          >
            <TextField
              size="small"
              label="Nome do normativo"
              placeholder="Filtrar por nome..."
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchOutlinedIcon sx={{ fontSize: 18, color: '#64748B' }} />
                    </InputAdornment>
                  ),
                },
              }}
            />

            <TextField
              size="small"
              label="Versão"
              placeholder="Ex.: 2.4"
              value={versionFilter}
              onChange={(e) => setVersionFilter(e.target.value)}
              slotProps={{
                htmlInput: {
                  style: { fontFamily: '"IBM Plex Mono", monospace' },
                },
              }}
            />

            <FormControl size="small" fullWidth>
              <InputLabel id="panel-author-filter-label">Solicitante</InputLabel>
              <Select
                labelId="panel-author-filter-label"
                id="panel-author-filter"
                value={authorFilter}
                label="Solicitante"
                onChange={(e) => setAuthorFilter(e.target.value)}
              >
                <MenuItem value="Todos">Todos</MenuItem>
                {uniqueAuthors.map((author) => (
                  <MenuItem key={author} value={author}>
                    {author}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl size="small" fullWidth>
              <InputLabel id="panel-status-filter-label">Status</InputLabel>
              <Select
                labelId="panel-status-filter-label"
                id="panel-status-filter"
                value={statusFilter}
                label="Status"
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              >
                <MenuItem value="Todos">Todos</MenuItem>
                {ALL_SUBMISSION_STATUSES.map((opt) => (
                  <MenuItem key={opt} value={opt}>
                    {opt}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <Typography
              variant="caption"
              sx={{
                color: '#64748B',
                fontWeight: 500,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              Exibindo {filteredSubmissions.length} de {submissoes.length}{' '}
              {submissoes.length === 1 ? 'solicitação' : 'solicitações'}
            </Typography>

            {hasActiveFilters && (
              <Button
                size="small"
                variant="text"
                onClick={handleClearFilters}
                sx={{ minHeight: 30, color: '#475569' }}
              >
                Limpar filtros
              </Button>
            )}
          </Box>
        </Box>

        {loading ? (
          <Box sx={{ p: 2.5 }}>
            {[1, 2, 3, 4].map((row) => (
              <Skeleton key={row} height={44} sx={{ my: 0.75 }} />
            ))}
          </Box>
        ) : filteredSubmissions.length > 0 ? (
          <TableContainer>
            <Table aria-label="Tabela do painel de análise">
              <TableHead>
                <TableRow>
                  <TableCell>Nome do normativo</TableCell>
                  <TableCell>Versão</TableCell>
                  <TableCell>Solicitante</TableCell>
                  <TableCell>Data de envio</TableCell>
                  <TableCell>Protocolo</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredSubmissions.map((row) => {
                  const statusInfo = STATUS_META[row.status];
                  return (
                    <TableRow
                      key={row.id}
                      hover
                      onClick={() => openDetails(row.id, row.protocolo, 'painel')}
                      sx={{
                        cursor: 'pointer',
                        '&:last-child td': { borderBottom: 0 },
                      }}
                    >
                      <TableCell sx={{ fontWeight: 600, color: '#0F172A', minWidth: 220 }}>
                        {row.titulo}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontFamily: '"IBM Plex Mono", monospace',
                          fontVariantNumeric: 'tabular-nums',
                          color: '#334155',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {row.versao}
                      </TableCell>
                      <TableCell sx={{ color: '#334155', whiteSpace: 'nowrap' }}>
                        <Typography variant="body2" sx={{ color: '#0F172A', fontWeight: 500 }}>
                          {row.solicitante.nome}
                        </Typography>
                        <Typography variant="caption" sx={{ color: '#64748B' }}>
                          {row.solicitante.email}
                        </Typography>
                      </TableCell>
                      <TableCell
                        sx={{
                          color: '#475569',
                          whiteSpace: 'nowrap',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {row.dataEnvio}
                      </TableCell>
                      <TableCell
                        sx={{
                          fontFamily: '"IBM Plex Mono", monospace',
                          fontVariantNumeric: 'tabular-nums',
                          fontWeight: 600,
                          color: '#0F172A',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {row.protocolo}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: 'nowrap' }}>
                        <Box
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 0.75,
                            color: statusInfo.color,
                            fontWeight: 600,
                            fontSize: '0.8125rem',
                          }}
                        >
                          {statusInfo.icon}
                          <span>{row.status}</span>
                        </Box>
                      </TableCell>
                      <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                        <Box
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 1,
                          }}
                        >
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<EditOutlinedIcon sx={{ fontSize: 15 }} />}
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingSubmissao(row);
                            }}
                            sx={{
                              minHeight: 32,
                              px: 1.5,
                              fontSize: '0.8125rem',
                              borderColor: '#CBD5E1',
                              color: '#0F172A',
                            }}
                          >
                            Alterar status
                          </Button>
                          <Button
                            size="small"
                            variant="text"
                            endIcon={<ArrowForwardOutlinedIcon sx={{ fontSize: 16 }} />}
                            onClick={(e) => {
                              e.stopPropagation();
                              openDetails(row.id, row.protocolo, 'painel');
                            }}
                            sx={{
                              minHeight: 32,
                              px: 1.25,
                              fontSize: '0.8125rem',
                              color: '#1D4ED8',
                            }}
                          >
                            Detalhes
                          </Button>
                        </Box>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Box sx={{ py: 6, px: 3, textAlign: 'center' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#0F172A', mb: 0.5 }}>
              Nenhuma solicitação encontrada
            </Typography>
            <Typography variant="body2" sx={{ color: '#64748B', mb: 2.5 }}>
              Nenhuma solicitação corresponde aos filtros aplicados no momento.
            </Typography>
            {hasActiveFilters && (
              <Button
                variant="outlined"
                onClick={handleClearFilters}
                sx={{ borderColor: '#CBD5E1', color: '#334155' }}
              >
                Limpar filtros
              </Button>
            )}
          </Box>
        )}
      </Paper>

      <StatusUpdateDialog
        open={Boolean(editingSubmissao)}
        submissao={editingSubmissao}
        currentUser={currentUser}
        onClose={() => setEditingSubmissao(null)}
        onConfirm={handleConfirmStatusUpdate}
      />
    </Box>
  );
}
