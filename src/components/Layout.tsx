import React, { useRef, useState } from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Divider,
  Drawer,
  FormControl,
  IconButton,
  InputLabel,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Select,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import FormatListBulletedOutlinedIcon from '@mui/icons-material/FormatListBulletedOutlined';
import FactCheckOutlinedIcon from '@mui/icons-material/FactCheckOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import AccountTreeOutlinedIcon from '@mui/icons-material/AccountTreeOutlined';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { NavigationView, UserProfileRole, Usuario } from '../types/normativo';
import { useNavigation } from '../navigation/NavigationContext';

const DRAWER_WIDTH = 264;

interface LayoutProps {
  user: Usuario;
  availableRoles: UserProfileRole[];
  onChangeProfile: (role: UserProfileRole) => void;
  mySubmissionsCount: number;
  allSubmissionsCount: number;
  children: React.ReactNode;
}

const VIEW_LABELS: Record<NavigationView, string> = {
  revisao: 'Revisão de Normativo de Processo de TI',
  solicitacoes: 'Minhas Solicitações',
  painel: 'Painel de análise',
  diretrizes: 'Diretrizes e Modelos',
};

export default function Layout({
  user,
  availableRoles,
  onChangeProfile,
  mySubmissionsCount,
  allSubmissionsCount,
  children,
}: LayoutProps) {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const { activeView, selectedProtocolLabel, navigateTo } = useNavigation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuAnchor, setUserMenuAnchor] = useState<null | HTMLElement>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const canAccessAnalysisPanel =
    user.role === 'Analista GEPOQ' || user.role === 'Administrador';

  const handleDrawerToggle = () => {
    setMobileOpen((prev) => !prev);
  };

  const handleSelectView = (view: NavigationView) => {
    navigateTo(view);
    if (!isDesktop) {
      setMobileOpen(false);
    }
  };

  const navItems: Array<{
    id: NavigationView;
    label: string;
    icon: React.ReactNode;
    count?: number;
    visible: boolean;
  }> = [
    {
      id: 'revisao',
      label: 'Revisão de Normativo',
      icon: <AssignmentOutlinedIcon fontSize="small" />,
      visible: true,
    },
    {
      id: 'solicitacoes',
      label: 'Minhas Solicitações',
      icon: <FormatListBulletedOutlinedIcon fontSize="small" />,
      count: mySubmissionsCount,
      visible: true,
    },
    {
      id: 'painel',
      label: 'Painel de análise',
      icon: <FactCheckOutlinedIcon fontSize="small" />,
      count: allSubmissionsCount,
      visible: canAccessAnalysisPanel,
    },
    {
      id: 'diretrizes',
      label: 'Diretrizes e Modelos',
      icon: <MenuBookOutlinedIcon fontSize="small" />,
      visible: true,
    },
  ];

  const drawerContent = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#FFFFFF',
      }}
    >
      <Box
        sx={{
          height: 64,
          px: 2.5,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          borderBottom: '1px solid #E2E8F0',
        }}
      >
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: '8px',
            backgroundColor: '#1D4ED8',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <AccountTreeOutlinedIcon sx={{ fontSize: 20 }} />
        </Box>
        <Typography
          variant="h6"
          sx={{
            fontSize: '1.05rem',
            fontWeight: 700,
            color: '#0F172A',
            whiteSpace: 'nowrap',
            letterSpacing: '-0.015em',
          }}
        >
          Portal GEPOQ
        </Typography>
      </Box>

      <Box sx={{ px: 1.5, py: 2.5, flexGrow: 1 }}>
        <Typography
          variant="caption"
          sx={{
            px: 1.5,
            mb: 1,
            display: 'block',
            color: '#64748B',
            fontWeight: 600,
            fontSize: '0.75rem',
          }}
        >
          Menu Principal
        </Typography>
        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
          {navItems
            .filter((item) => item.visible)
            .map((item) => {
              const isSelected = activeView === item.id;
              return (
                <ListItemButton
                  key={item.id}
                  selected={isSelected}
                  onClick={() => handleSelectView(item.id)}
                  sx={{
                    minHeight: 42,
                    borderRadius: '8px',
                    px: 1.5,
                    color: isSelected ? '#1D4ED8' : '#334155',
                    backgroundColor: isSelected ? '#EFF6FF' : 'transparent',
                    '&.Mui-selected': {
                      backgroundColor: '#EFF6FF',
                      color: '#1D4ED8',
                      '&:hover': {
                        backgroundColor: '#DBEAFE',
                      },
                    },
                    '&:hover': {
                      backgroundColor: '#F1F5F9',
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 34,
                      color: isSelected ? '#1D4ED8' : '#64748B',
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    slotProps={{
                      primary: {
                        noWrap: true,
                        sx: {
                          fontSize: '0.875rem',
                          fontWeight: isSelected ? 600 : 500,
                        },
                      },
                    }}
                  />
                  {typeof item.count === 'number' && (
                    <Typography
                      component="span"
                      sx={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        fontFamily: '"IBM Plex Mono", monospace',
                        fontVariantNumeric: 'tabular-nums',
                        color: isSelected ? '#1D4ED8' : '#64748B',
                        ml: 1,
                      }}
                    >
                      {item.count}
                    </Typography>
                  )}
                </ListItemButton>
              );
            })}
        </List>
      </Box>

      <Divider sx={{ borderColor: '#E2E8F0' }} />
      <Box sx={{ p: 2.5 }}>
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            color: '#475569',
            fontWeight: 600,
            mb: 0.5,
            fontSize: '0.75rem',
          }}
        >
          Fluxo complementar Bizagi
        </Typography>
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            color: '#64748B',
            lineHeight: 1.5,
            fontSize: '0.75rem',
          }}
        >
          Após enviar a minuta pelo portal, encaminhe o arquivo .bpm ao GRUPO GEPOQ por e-mail.
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box
      ref={containerRef}
      sx={{
        display: 'flex',
        minHeight: 600,
        position: 'relative',
        backgroundColor: '#F8FAFC',
        overflowX: 'hidden',
      }}
    >
      {/* Mobile temporary drawer scoped inside container */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true,
          disablePortal: true,
          container: () => containerRef.current,
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          position: 'absolute',
          '& .MuiBackdrop-root': {
            position: 'absolute',
          },
          '& .MuiDrawer-paper': {
            position: 'absolute',
            boxSizing: 'border-box',
            width: DRAWER_WIDTH,
            borderRight: '1px solid #E2E8F0',
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop sidebar positioned statically inside container */}
      <Box
        component="nav"
        aria-label="Menu lateral"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: DRAWER_WIDTH,
          flexShrink: 0,
          borderRight: '1px solid #E2E8F0',
          backgroundColor: '#FFFFFF',
        }}
      >
        {drawerContent}
      </Box>

      {/* Right Column: Static AppBar + Main Content + Footer */}
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          minHeight: 600,
        }}
      >
        {/* Top AppBar */}
        <AppBar
          position="static"
          elevation={0}
          sx={{
            backgroundColor: '#FFFFFF',
            color: '#0F172A',
            borderBottom: '1px solid #E2E8F0',
          }}
        >
        <Toolbar
          sx={{
            minHeight: 64,
            px: { xs: 2, sm: 3, md: 4 },
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
            {!isDesktop && (
              <IconButton
                color="inherit"
                aria-label="Abrir menu lateral"
                edge="start"
                onClick={handleDrawerToggle}
                sx={{ color: '#334155' }}
              >
                <MenuIcon />
              </IconButton>
            )}

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, minWidth: 0 }}>
              {!isDesktop && (
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontFamily: '"Plus Jakarta Sans", sans-serif',
                    fontWeight: 700,
                    color: '#0F172A',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                  }}
                >
                  Portal GEPOQ
                </Typography>
              )}
              {!isDesktop && (
                <Typography sx={{ color: '#CBD5E1', display: { xs: 'none', sm: 'inline' } }}>
                  /
                </Typography>
              )}
              <Typography
                variant="body2"
                noWrap
                sx={{
                  color: '#475569',
                  fontWeight: 500,
                  display: { xs: 'none', sm: 'block' },
                }}
              >
                {isDesktop
                  ? `Portal GEPOQ  /  ${VIEW_LABELS[activeView]}${
                      selectedProtocolLabel ? `  /  ${selectedProtocolLabel}` : ''
                    }`
                  : `${VIEW_LABELS[activeView]}${
                      selectedProtocolLabel ? ` / ${selectedProtocolLabel}` : ''
                    }`}
              </Typography>
            </Box>
          </Box>

          {/* Right zone: Profile selector + Mock user */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 1, sm: 2 }, flexShrink: 0 }}>
            {availableRoles.length > 1 ? (
              <FormControl size="small" sx={{ minWidth: { xs: 136, sm: 168 } }}>
                <InputLabel id="header-profile-selector-label">Perfil</InputLabel>
                <Select
                  labelId="header-profile-selector-label"
                  id="header-profile-selector"
                  value={user.role}
                  label="Perfil"
                  onChange={(e) => onChangeProfile(e.target.value as UserProfileRole)}
                  sx={{
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    backgroundColor: '#F8FAFC',
                  }}
                >
                  {availableRoles.map((roleOption) => (
                    <MenuItem key={roleOption} value={roleOption} sx={{ fontSize: '0.875rem' }}>
                      {roleOption}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            ) : (
              <Typography
                variant="body2"
                sx={{
                  color: '#475569',
                  fontWeight: 500,
                  whiteSpace: 'nowrap',
                }}
              >
                {user.role}
              </Typography>
            )}

            <Box
              component="button"
              type="button"
              onClick={(e: React.MouseEvent<HTMLButtonElement>) =>
                setUserMenuAnchor(e.currentTarget)
              }
              aria-label="Perfil do usuário"
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.25,
                px: 1.25,
                py: 0.75,
                borderRadius: '8px',
                border: '1px solid transparent',
                backgroundColor: 'transparent',
                cursor: 'pointer',
                textAlign: 'left',
                flexShrink: 0,
                transition: 'background-color 150ms ease, border-color 150ms ease',
                '&:hover': {
                  backgroundColor: '#F8FAFC',
                  borderColor: '#E2E8F0',
                },
                '&:focus-visible': {
                  outline: '2px solid #1D4ED8',
                  outlineOffset: '2px',
                },
              }}
            >
              <Avatar
                src={user.avatarUrl || undefined}
                alt={user.name}
                slotProps={{ img: { referrerPolicy: 'no-referrer' } }}
                sx={{
                  width: 34,
                  height: 34,
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  backgroundColor: '#DBEAFE',
                  color: '#1E40AF',
                }}
              >
                {user.initials}
              </Avatar>
              <Box sx={{ display: { xs: 'none', lg: 'block' }, minWidth: 0 }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    color: '#0F172A',
                    lineHeight: 1.25,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {user.name}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: '#64748B',
                    display: 'block',
                    lineHeight: 1.25,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {user.role}
                </Typography>
              </Box>
              <KeyboardArrowDownIcon sx={{ fontSize: 18, color: '#64748B' }} />
            </Box>
          </Box>

          <Menu
            anchorEl={userMenuAnchor}
            open={Boolean(userMenuAnchor)}
            onClose={() => setUserMenuAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
            slotProps={{
              paper: {
                sx: {
                  mt: 1,
                  minWidth: 256,
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 4px 16px rgba(15, 23, 42, 0.08)',
                },
              },
            }}
          >
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#0F172A' }}>
                {user.name}
              </Typography>
              <Typography variant="caption" sx={{ color: '#64748B', display: 'block' }}>
                {user.email}
              </Typography>
              <Typography variant="caption" sx={{ color: '#1D4ED8', fontWeight: 600, display: 'block', mt: 0.5 }}>
                Perfil ativo: {user.role}
              </Typography>
              <Typography variant="caption" sx={{ color: '#475569', display: 'block' }}>
                {user.department}
              </Typography>
            </Box>
            <Divider />
            <MenuItem
              onClick={() => {
                setUserMenuAnchor(null);
                handleSelectView('revisao');
              }}
              sx={{ fontSize: '0.875rem', py: 1 }}
            >
              Nova Revisão de Normativo
            </MenuItem>
            <MenuItem
              onClick={() => {
                setUserMenuAnchor(null);
                handleSelectView('solicitacoes');
              }}
              sx={{ fontSize: '0.875rem', py: 1 }}
            >
              Minhas Solicitações ({mySubmissionsCount})
            </MenuItem>
            {canAccessAnalysisPanel && (
              <MenuItem
                onClick={() => {
                  setUserMenuAnchor(null);
                  handleSelectView('painel');
                }}
                sx={{ fontSize: '0.875rem', py: 1 }}
              >
                Painel de análise ({allSubmissionsCount})
              </MenuItem>
            )}
          </Menu>
        </Toolbar>
      </AppBar>

      <Box
        component="main"
          sx={{
            flexGrow: 1,
            width: '100%',
            maxWidth: 1140,
            mx: 'auto',
            px: { xs: 2, sm: 3, md: 4 },
            py: { xs: 3, md: 4 },
          }}
        >
          {children}
        </Box>

        <Box
          component="footer"
          sx={{
            borderTop: '1px solid #E2E8F0',
            backgroundColor: '#FFFFFF',
            px: { xs: 2, sm: 3, md: 4 },
            py: 2,
          }}
        >
          <Box
            sx={{
              maxWidth: 1140,
              mx: 'auto',
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
              gap: 1,
            }}
          >
            <Typography variant="caption" sx={{ color: '#64748B' }}>
              © 2026 Portal GEPOQ · Gerência de Processos e Qualidade de TI
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748B' }}>
              Atendimento normativo interno · Armazenamento em memória na sessão
            </Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
