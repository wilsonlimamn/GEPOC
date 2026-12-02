/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { Box, CircularProgress, ScopedCssBaseline, ThemeProvider } from '@mui/material';
import { gepoqTheme } from './theme';
import Layout from './components/Layout';
import NormativoForm from './components/NormativoForm';
import ConfirmationScreen from './components/ConfirmationScreen';
import SubmissionsList from './components/SubmissionsList';
import SubmissionDetailsPage from './components/SubmissionDetailsPage';
import AnalysisPanel from './components/AnalysisPanel';
import GuidelinesView from './components/GuidelinesView';
import { useServices } from './services/ServiceContext';
import { useNavigation } from './navigation/NavigationContext';
import {
  Submissao,
  UserProfileRole,
  Usuario,
} from './types/normativo';

export default function App() {
  const { usuarioService, normativoService } = useServices();
  const {
    activeView,
    selectedSubmissaoId,
    detailsOriginView,
    confirmedSubmissao,
    navigateTo,
    closeDetails,
    setConfirmedSubmissao,
  } = useNavigation();

  const [currentUser, setCurrentUser] = useState<Usuario | null>(null);
  const [availableRoles, setAvailableRoles] = useState<UserProfileRole[]>([]);
  const [mySubmissionsCount, setMySubmissionsCount] = useState(0);
  const [allSubmissionsCount, setAllSubmissionsCount] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const refreshCounts = useCallback(
    async (userEmail: string) => {
      const [mine, all] = await Promise.all([
        normativoService.listarPorSolicitante(userEmail),
        normativoService.listarTodas(),
      ]);
      setMySubmissionsCount(mine.length);
      setAllSubmissionsCount(all.length);
    },
    [normativoService]
  );

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      const [user, roles] = await Promise.all([
        usuarioService.obterUsuarioAtual(),
        usuarioService.listarPerfisDisponiveis(),
      ]);
      if (!active) return;
      setCurrentUser(user);
      setAvailableRoles(roles);
      await refreshCounts(user.email);
    };
    void bootstrap();
    return () => {
      active = false;
    };
  }, [usuarioService, refreshCounts]);

  const canAccessAnalysisPanel =
    currentUser?.role === 'Analista GEPOQ' || currentUser?.role === 'Administrador';

  const handleDataChanged = useCallback(async () => {
    setRefreshKey((k) => k + 1);
    if (currentUser) {
      await refreshCounts(currentUser.email);
    }
  }, [currentUser, refreshCounts]);

  const handleSubmitted = async (created: Submissao) => {
    setConfirmedSubmissao(created);
    await handleDataChanged();
  };

  const handleProfileChange = async (nextRole: UserProfileRole) => {
    const updatedUser = await usuarioService.alternarPerfil(nextRole);
    setCurrentUser(updatedUser);
    closeDetails();
    if (nextRole === 'Autor' && activeView === 'painel') {
      navigateTo('solicitacoes');
    }
    await refreshCounts(updatedUser.email);
  };

  if (!currentUser) {
    return (
      <ThemeProvider theme={gepoqTheme}>
        <ScopedCssBaseline
          className="gepoq-root"
          sx={{
            backgroundColor: '#F8FAFC',
            color: '#0F172A',
            fontFamily: '"Public Sans", -apple-system, BlinkMacSystemFont, sans-serif',
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale',
          }}
        >
          <Box
            sx={{
              minHeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: '#F8FAFC',
            }}
          >
            <CircularProgress size={28} />
          </Box>
        </ScopedCssBaseline>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={gepoqTheme}>
      <ScopedCssBaseline
        className="gepoq-root"
        sx={{
          backgroundColor: '#F8FAFC',
          color: '#0F172A',
          fontFamily: '"Public Sans", -apple-system, BlinkMacSystemFont, sans-serif',
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
        }}
      >
        <Layout
        user={currentUser}
        availableRoles={availableRoles}
        onChangeProfile={(role) => void handleProfileChange(role)}
        mySubmissionsCount={mySubmissionsCount}
        allSubmissionsCount={allSubmissionsCount}
      >
        {activeView === 'revisao' &&
          (confirmedSubmissao ? (
            <ConfirmationScreen
              submissao={confirmedSubmissao}
              onNewRequest={() => setConfirmedSubmissao(null)}
              onViewRequests={() => navigateTo('solicitacoes')}
            />
          ) : (
            <NormativoForm
              currentUser={currentUser}
              onSubmitted={(created) => void handleSubmitted(created)}
            />
          ))}

        {activeView === 'solicitacoes' &&
          (selectedSubmissaoId ? (
            <SubmissionDetailsPage
              submissaoId={selectedSubmissaoId}
              currentUser={currentUser}
              backLabel="Voltar para Minhas Solicitações"
              onBack={closeDetails}
              onDataChanged={() => void handleDataChanged()}
            />
          ) : (
            <SubmissionsList
              currentUser={currentUser}
              refreshKey={refreshKey}
            />
          ))}

        {activeView === 'painel' &&
          canAccessAnalysisPanel &&
          (selectedSubmissaoId ? (
            <SubmissionDetailsPage
              submissaoId={selectedSubmissaoId}
              currentUser={currentUser}
              backLabel={
                detailsOriginView === 'painel'
                  ? 'Voltar para o Painel de análise'
                  : 'Voltar para Minhas Solicitações'
              }
              onBack={closeDetails}
              onDataChanged={() => void handleDataChanged()}
            />
          ) : (
            <AnalysisPanel
              currentUser={currentUser}
              refreshKey={refreshKey}
              onDataChanged={() => void handleDataChanged()}
            />
          ))}

        {activeView === 'diretrizes' && <GuidelinesView />}
        </Layout>
      </ScopedCssBaseline>
    </ThemeProvider>
  );
}
