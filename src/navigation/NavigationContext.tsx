import React, { createContext, useCallback, useContext, useState } from 'react';
import { NavigationView, Submissao } from '../types/normativo';

export type DetailsOriginView = 'solicitacoes' | 'painel';

interface NavigationContextValue {
  activeView: NavigationView;
  selectedSubmissaoId: string | null;
  selectedProtocolLabel: string | undefined;
  detailsOriginView: DetailsOriginView;
  confirmedSubmissao: Submissao | null;
  navigateTo: (view: NavigationView) => void;
  openDetails: (submissaoId: string, protocolo: string, origin: DetailsOriginView) => void;
  closeDetails: () => void;
  setConfirmedSubmissao: (submissao: Submissao | null) => void;
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

interface NavigationProviderProps {
  initialView?: NavigationView;
  children: React.ReactNode;
}

export function NavigationProvider({
  initialView = 'revisao',
  children,
}: NavigationProviderProps) {
  const [activeView, setActiveView] = useState<NavigationView>(initialView);
  const [selectedSubmissaoId, setSelectedSubmissaoId] = useState<string | null>(null);
  const [selectedProtocolLabel, setSelectedProtocolLabel] = useState<string | undefined>(
    undefined
  );
  const [detailsOriginView, setDetailsOriginView] =
    useState<DetailsOriginView>('solicitacoes');
  const [confirmedSubmissao, setConfirmedSubmissao] = useState<Submissao | null>(null);

  const navigateTo = useCallback((view: NavigationView) => {
    setActiveView(view);
    setSelectedSubmissaoId(null);
    setSelectedProtocolLabel(undefined);
    if (view === 'revisao') {
      setConfirmedSubmissao(null);
    }
  }, []);

  const openDetails = useCallback(
    (submissaoId: string, protocolo: string, origin: DetailsOriginView) => {
      setDetailsOriginView(origin);
      setSelectedSubmissaoId(submissaoId);
      setSelectedProtocolLabel(protocolo);
    },
    []
  );

  const closeDetails = useCallback(() => {
    setSelectedSubmissaoId(null);
    setSelectedProtocolLabel(undefined);
  }, []);

  return (
    <NavigationContext.Provider
      value={{
        activeView,
        selectedSubmissaoId,
        selectedProtocolLabel,
        detailsOriginView,
        confirmedSubmissao,
        navigateTo,
        openDetails,
        closeDetails,
        setConfirmedSubmissao,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation(): NavigationContextValue {
  const ctx = useContext(NavigationContext);
  if (!ctx) {
    throw new Error('useNavigation deve ser utilizado dentro de um NavigationProvider.');
  }
  return ctx;
}
