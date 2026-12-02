import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  FormControl,
  IconButton,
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
import CloseOutlinedIcon from '@mui/icons-material/CloseOutlined';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';
import { StatusSubmissao, Submissao, Usuario } from '../types/normativo';
import { ALL_SUBMISSION_STATUSES, STATUS_META } from '../data/statusMeta';
import { useServices } from '../services/ServiceContext';
import { useNavigation } from '../navigation/NavigationContext';

interface SubmissionsListProps {
  currentUser: Usuario;
  refreshKey?: number;
}

type StatusFilter = 'Todos' | StatusSubmissao;

export default function SubmissionsList({
  currentUser,
  refreshKey = 0,
}: SubmissionsListProps) {
  const { normativoService } = useServices();
  const { navigateTo, openDetails } = useNavigation();
  const [submissoes, setSubmissoes] = useState<Submissao[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [nameFilter, setNameFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Todos');

  const loadSubmissions = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const data = await normativoService.listarPorSolicitante(currentUser.email);
      setSubmissoes(data);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Erro ao carregar suas solicitações.'
      );
    } finally {
      setLoading(false);
    }
  }, [normativoService, currentUser.email]);

  useEffect(() => {
    void loadSubmissions();
  }, [loadSubmissions, refreshKey]);

  const filteredSubmissions = useMemo(() => {
    const query = nameFilter.trim().toLowerCase();
    return submissoes.filter((item) => {
      const matchesStatus =
        statusFilter === 'Todos' || item.status === statusFilter;
      const matchesName =
        !query || item.titulo.toLowerCase().includes(query);
      return matchesStatus && matchesName;
    });
  }, [submissoes, nameFilter, statusFilter]);

  const statusOptions: StatusFilter[] = ['Todos', ...ALL_SUBMISSION_STATUSES];
  const hasActiveFilters = Boolean(nameFilter.trim()) || statusFilter !== 'Todos';

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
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
            Minhas Solicitações
          </Typography>
          <Typography variant="body2" sx={{ color: '#475569' }}>
            Solicitações registradas por {currentUser.name}. Clique em qualquer item para visualizar os detalhes completos.
          </Typography>
        </Box>

        <Button
          variant="contained"
          color="primary"
          startIcon={<AddOutlinedIcon />}
          onClick={() => navigateTo('revisao')}
        >
          Nova Revisão
        </Button>
      </Box>

      {errorMessage && (
        <Alert
          severity="error"
          sx={{ mb: 3, border: '1px solid #FECACA' }}
          action={
            <Button color="inherit" size="small" onClick={() => void loadSubmissions()}>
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
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' },
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'stretch', sm: 'center' },
              gap: 2,
              flexGrow: 1,
            }}
          >
            <TextField
              size="small"
              label="Filtrar por nome do normativo"
              placeholder="Digite o nome do normativo..."
              value={nameFilter}
              onChange={(e) => setNameFilter(e.target.value)}
              sx={{ width: { xs: '100%', sm: 320 } }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchOutlinedIcon sx={{ fontSize: 18, color: '#64748B' }} />
                    </InputAdornment>
                  ),
                  endAdornment: nameFilter ? (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        aria-label="Limpar filtro por nome"
                        onClick={() => setNameFilter('')}
                      >
                        <CloseOutlinedIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                },
              }}
            />

            <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 230 } }}>
              <InputLabel id="status-filter-label">Status</InputLabel>
              <Select
                labelId="status-filter-label"
                id="status-filter"
                value={statusFilter}
                label="Status"
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              >
                {statusOptions.map((option) => (
                  <MenuItem key={option} value={option}>
                    {option}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {hasActiveFilters && (
              <Button
                variant="text"
                size="small"
                onClick={() => {
                  setNameFilter('');
                  setStatusFilter('Todos');
                }}
                sx={{ color: '#475569', alignSelf: { xs: 'flex-start', sm: 'center' } }}
              >
                Limpar filtros
              </Button>
            )}
          </Box>

          <Typography
            variant="caption"
            sx={{
              color: '#64748B',
              fontWeight: 500,
              whiteSpace: 'nowrap',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {filteredSubmissions.length}{' '}
            {filteredSubmissions.length === 1 ? 'solicitação' : 'solicitações'}
          </Typography>
        </Box>

        {loading ? (
          <Box sx={{ p: 2.5 }}>
            {[1, 2, 3].map((row) => (
              <Skeleton key={row} height={44} sx={{ my: 0.75 }} />
            ))}
          </Box>
        ) : filteredSubmissions.length > 0 ? (
          <TableContainer>
            <Table aria-label="Lista de solicitações de revisão">
              <TableHead>
                <TableRow>
                  <TableCell>Nome do normativo</TableCell>
                  <TableCell>Versão</TableCell>
                  <TableCell>Data de envio</TableCell>
                  <TableCell>Protocolo</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Ação</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredSubmissions.map((row) => {
                  const statusInfo = STATUS_META[row.status];
                  return (
                    <TableRow
                      key={row.id}
                      hover
                      onClick={() => openDetails(row.id, row.protocolo, 'solicitacoes')}
                      sx={{
                        cursor: 'pointer',
                        '&:last-child td': { borderBottom: 0 },
                      }}
                    >
                      <TableCell sx={{ fontWeight: 600, color: '#0F172A', minWidth: 240 }}>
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
                        <Button
                          size="small"
                          variant="text"
                          endIcon={<ArrowForwardOutlinedIcon sx={{ fontSize: 16 }} />}
                          onClick={(e) => {
                            e.stopPropagation();
                            openDetails(row.id, row.protocolo, 'solicitacoes');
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
              {submissoes.length === 0
                ? 'Você ainda não possui solicitações registradas neste perfil.'
                : 'Ajuste os filtros de nome ou status, ou envie uma nova solicitação de revisão.'}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1.5 }}>
              {hasActiveFilters && (
                <Button
                  variant="outlined"
                  onClick={() => {
                    setNameFilter('');
                    setStatusFilter('Todos');
                  }}
                  sx={{ borderColor: '#CBD5E1', color: '#334155' }}
                >
                  Limpar filtros
                </Button>
              )}
              <Button variant="contained" onClick={() => navigateTo('revisao')}>
                Nova solicitação
              </Button>
            </Box>
          </Box>
        )}
      </Paper>
    </Box>
  );
}
