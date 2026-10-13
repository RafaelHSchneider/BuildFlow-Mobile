import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';

const ICON_MAP = {
  // Navigation & Core Entities
  dashboard: 'stats-chart',
  clientes: 'people',
  usuarios: 'person',
  materiais: 'cube',
  projetos: 'business',
  obras: 'business',

  // Project Tabs & Steps
  etapas: 'layers',
  tarefas: 'checkmark-circle',
  despesas: 'cash',

  // Expense Categories
  material: 'cube',
  servico: 'construct',
  service: 'construct',
  transporte: 'car',
  transport: 'car',

  // Actions
  edit: 'pencil',
  editar: 'pencil',
  delete: 'trash',
  excluir: 'trash',
  add: 'add',
  novo: 'add',
  'user-add': 'person-add',
  'novo-usuario': 'person-add',
  'novo-cliente': 'person-add',
  'novo-material': 'cube',
  back: 'arrow-back',
  voltar: 'arrow-back',
  forward: 'arrow-forward',
  avancar: 'arrow-forward',
  close: 'close',
  fechar: 'close',
  menu: 'menu',
  search: 'search',
  buscar: 'search',
  logout: 'log-out',
  sair: 'log-out',

  // Status & Metadata
  calendar: 'calendar',
  data: 'calendar',
  prazo: 'calendar',
  time: 'time',
  tempo: 'time',
  clock: 'time',
  pendente: 'hourglass',
  progresso: 'trending-up',
  check: 'checkmark',
  checked: 'checkmark',
  concluido: 'checkmark-circle',
  ban: 'ban',
  desativar: 'ban',
  offline: 'cloud-offline',
  sync: 'cloud-upload',
  alert: 'alert-circle',
  aviso: 'alert-circle',
  briefcase: 'briefcase',
  construtora: 'briefcase',
  engenheiro: 'construct',
  construct: 'construct',
  'hard-hat': 'construct',
  capacete: 'construct',
  perfil: 'person-circle',
  profile: 'person-circle',
  phone: 'call',
  telefone: 'call',
  location: 'location',
  local: 'location',
  hammer: 'hammer',
  'chevron-down': 'chevron-down',
  'chevron-up': 'chevron-up',
  mail: 'mail',
  email: 'mail',
  lock: 'lock-closed',
  'lock-closed': 'lock-closed',
  senha: 'lock-closed',
  eye: 'eye',
  'eye-off': 'eye-off',
};

const SIZE_MAP = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 28,
  xxl: 32,
};

export default function AppIcon({
  name,
  size = 20,
  color = '#2C3E7F',
  style,
}) {
  const iconName = ICON_MAP[name] || name || 'ellipse';
  const resolvedSize = typeof size === 'string' ? (SIZE_MAP[size] || 20) : size;

  return (
    <Ionicons
      name={iconName}
      size={resolvedSize}
      color={color}
      style={style}
    />
  );
}
