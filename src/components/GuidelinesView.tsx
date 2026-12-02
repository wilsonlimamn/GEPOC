import React from 'react';
import { Box, Button, Divider, Paper, Stack, Typography } from '@mui/material';
import AssignmentOutlinedIcon from '@mui/icons-material/AssignmentOutlined';
import { useNavigation } from '../navigation/NavigationContext';

export default function GuidelinesView() {
  const { navigateTo } = useNavigation();
  const steps = [
    {
      index: '01.',
      title: 'Preenchimento e envio da minuta no Portal GEPOQ',
      description:
        'Informe o nome oficial do normativo, o número de versão proposto e anexe a minuta em formato Microsoft Word (.doc ou .docx) com tamanho máximo de 10 MB. Para atualizações, descreva as principais alterações realizadas.',
    },
    {
      index: '02.',
      title: 'Envio complementar do projeto Bizagi (.bpm)',
      description:
        'Após concluir o envio no portal e receber o número de protocolo, encaminhe um e-mail ao GRUPO GEPOQ anexando o arquivo de projeto do Bizagi (.bpm) correspondente ao processo.',
    },
    {
      index: '03.',
      title: 'Análise técnica e retorno de conformidade',
      description:
        'A equipe GEPOQ realiza a validação documental e de modelagem BPMN, registrando eventuais apontamentos ou aprovando a publicação oficial do normativo.',
    },
  ];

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
          Diretrizes e Modelos
        </Typography>
        <Typography variant="body1" sx={{ color: '#475569', maxWidth: 720 }}>
          Orientações gerais para elaboração, versionamento e submissão de normativos de processos de TI.
        </Typography>
      </Box>

      <Paper
        sx={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          p: { xs: 2.5, sm: 4 },
        }}
      >
        <Stack spacing={3}>
          <Box>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#0F172A', mb: 2 }}>
              Etapas do fluxo de revisão normativa
            </Typography>
            <Stack spacing={2.5} divider={<Divider sx={{ borderColor: '#F1F5F9' }} />}>
              {steps.map((step) => (
                <Box key={step.index} sx={{ display: 'flex', gap: 2 }}>
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontFamily: '"IBM Plex Mono", monospace',
                      fontVariantNumeric: 'tabular-nums',
                      fontWeight: 600,
                      color: '#1D4ED8',
                      flexShrink: 0,
                    }}
                  >
                    {step.index}
                  </Typography>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#0F172A', mb: 0.5 }}>
                      {step.title}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#475569', lineHeight: 1.6 }}>
                      {step.description}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Stack>
          </Box>

          <Divider sx={{ borderColor: '#E2E8F0' }} />

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 3,
            }}
          >
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#0F172A', mb: 0.75 }}>
                Requisitos da minuta
              </Typography>
              <Typography variant="body2" sx={{ color: '#475569', lineHeight: 1.6 }}>
                Arquivo único nos formatos .doc ou .docx, com limite de 10 MB. Recomenda-se ativar o
                controle de alterações no Word quando se tratar de revisão de versão existente.
              </Typography>
            </Box>

            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#0F172A', mb: 0.75 }}>
                Convenção de versionamento
              </Typography>
              <Typography variant="body2" sx={{ color: '#475569', lineHeight: 1.6 }}>
                Utilize numeração sequencial clara (ex.: 1.0 para novos normativos, 1.1 para ajustes
                pontuais e 2.0 para reestruturações de fluxo ou responsabilidades).
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ borderColor: '#E2E8F0' }} />

          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button
              variant="contained"
              startIcon={<AssignmentOutlinedIcon />}
              onClick={() => navigateTo('revisao')}
            >
              Ir para o formulário de revisão
            </Button>
          </Box>
        </Stack>
      </Paper>
    </Box>
  );
}
