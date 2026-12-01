import React from 'react';
import SendOutlinedIcon from '@mui/icons-material/SendOutlined';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined';
import ErrorOutlineOutlinedIcon from '@mui/icons-material/ErrorOutlineOutlined';
import { StatusSubmissao } from '../types/normativo';

export const ALL_SUBMISSION_STATUSES: StatusSubmissao[] = [
  'Enviado',
  'Em análise',
  'Conforme',
  'Ajustes necessários',
];

export const STATUS_META: Record<
  StatusSubmissao,
  {
    color: string;
    bgColor: string;
    borderColor: string;
    icon: React.ReactNode;
  }
> = {
  Enviado: {
    color: '#1D4ED8',
    bgColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    icon: <SendOutlinedIcon sx={{ fontSize: 16 }} />,
  },
  'Em análise': {
    color: '#B45309',
    bgColor: '#FFFBEB',
    borderColor: '#FDE68A',
    icon: <RateReviewOutlinedIcon sx={{ fontSize: 16 }} />,
  },
  Conforme: {
    color: '#15803D',
    bgColor: '#F0FDF4',
    borderColor: '#BBF7D0',
    icon: <CheckCircleOutlinedIcon sx={{ fontSize: 16 }} />,
  },
  'Ajustes necessários': {
    color: '#B91C1C',
    bgColor: '#FEF2F2',
    borderColor: '#FECACA',
    icon: <ErrorOutlineOutlinedIcon sx={{ fontSize: 16 }} />,
  },
};
