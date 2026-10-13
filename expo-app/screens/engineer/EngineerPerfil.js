import React, { useState } from 'react';
import {
  StyleSheet,
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useAuth, useSync } from '../../src/hooks';
import * as api from '../../src/services/api';
import AppIcon from '../../components/common/AppIcon';

export default function EngineerPerfil({ onMenuPress }) {
  const { user, logout } = useAuth();
  const { syncNow, isSyncing, status, lastSync, pendingCount } = useSync();

  // Estados para troca de senha
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submittingPassword, setSubmittingPassword] = useState(false);

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Atenção', 'Preencha todos os campos para alterar a senha.');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Atenção', 'A nova senha deve ter no mínimo 6 caracteres.');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Erro', 'A nova senha e a confirmação não coincidem.');
      return;
    }

    if (!user?.id) {
      Alert.alert('Erro', 'Identificador de usuário não encontrado.');
      return;
    }

    setSubmittingPassword(true);
    try {
      await api.users.changePassword(user.id, currentPassword, newPassword);
      Alert.alert('Sucesso', 'Senha alterada com sucesso!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      console.error('[EngineerPerfil] Erro ao alterar senha:', err);
      Alert.alert('Erro', err.message || 'Falha ao alterar senha. Verifique a senha atual.');
    } finally {
      setSubmittingPassword(false);
    }
  };

  const formatLastSync = (date) => {
    if (!date) return 'Nunca sincronizado';
    return new Date(date).toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onMenuPress} style={styles.menuButton}>
          <AppIcon name="menu" size={24} color="#2C3E7F" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Meu Perfil</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Card Profissional do Engenheiro */}
      <View style={styles.profileCard}>
        <View style={styles.avatarLarge}>
          <Text style={styles.avatarLargeText}>
            {(user?.name || 'E').charAt(0).toUpperCase()}
          </Text>
        </View>

        <Text style={styles.userName}>{user?.name || 'Engenheiro Responsável'}</Text>
        <Text style={styles.userRole}>Engenheiro Civil de Campo</Text>

        {/* Badge do CREA */}
        <View style={styles.creaContainer}>
          <AppIcon name="construct" size={16} color="#2C3E7F" />
          <Text style={styles.creaNumber}>CREA: {user?.crea || 'Não registrado'}</Text>
        </View>

        <View style={styles.divider} />

        {/* Dados de Contato e Registro */}
        <View style={styles.infoList}>
          <View style={styles.infoItem}>
            <View style={styles.infoIconWrapper}>
              <AppIcon name="mail" size={16} color="#64748B" />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>E-mail</Text>
              <Text style={styles.infoValue}>{user?.email || '—'}</Text>
            </View>
          </View>

          <View style={styles.infoItem}>
            <View style={styles.infoIconWrapper}>
              <AppIcon name="phone" size={16} color="#64748B" />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Telefone</Text>
              <Text style={styles.infoValue}>{user?.phone || 'Não cadastrado'}</Text>
            </View>
          </View>

          <View style={styles.infoItem}>
            <View style={styles.infoIconWrapper}>
              <AppIcon name="check" size={16} color="#16A34A" />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Status no Sistema</Text>
              <Text style={[styles.infoValue, { color: '#16A34A', fontWeight: '700' }]}>
                {user?.is_active !== false ? 'Conta Ativa & Habilitada' : 'Inativo'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Seção de Sincronização Local SQLite */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <AppIcon name="sync" size={20} color="#2C3E7F" />
          <Text style={styles.sectionTitle}>Sincronização & Armazenamento</Text>
        </View>
        <Text style={styles.sectionDesc}>
          Seus dados de obras, etapas e despesas ficam salvos no banco SQLite local do celular para funcionamento offline.
        </Text>

        <View style={styles.syncStatsRow}>
          <View style={styles.syncStat}>
            <Text style={styles.syncStatLabel}>Status</Text>
            <Text style={[styles.syncStatValue, { color: isSyncing ? '#D97706' : '#16A34A' }]}>
              {isSyncing ? 'Sincronizando...' : 'Operacional'}
            </Text>
          </View>
          <View style={styles.syncStat}>
            <Text style={styles.syncStatLabel}>Fila Pendente</Text>
            <Text style={styles.syncStatValue}>{pendingCount} alterações</Text>
          </View>
          <View style={styles.syncStat}>
            <Text style={styles.syncStatLabel}>Último Sync</Text>
            <Text style={styles.syncStatValue}>{formatLastSync(lastSync)}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={[styles.syncButton, isSyncing && styles.syncButtonDisabled]}
          onPress={() => syncNow()}
          disabled={isSyncing}
          activeOpacity={0.8}
        >
          {isSyncing ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <>
              <AppIcon name="sync" size={16} color="#FFF" />
              <Text style={styles.syncButtonText}>Sincronizar Agora</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Seção de Alteração de Senha */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <AppIcon name="lock" size={20} color="#2C3E7F" />
          <Text style={styles.sectionTitle}>Segurança da Conta</Text>
        </View>
        <Text style={styles.sectionDesc}>
          Altere sua senha de acesso ao BuildFlow.
        </Text>

        <View style={styles.formGroup}>
          <Text style={styles.inputLabel}>Senha Atual</Text>
          <TextInput
            style={styles.input}
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder="Digite a senha atual"
            placeholderTextColor="#94A3B8"
            secureTextEntry={!showPassword}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.inputLabel}>Nova Senha (mínimo 6 caracteres)</Text>
          <TextInput
            style={styles.input}
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Digite a nova senha"
            placeholderTextColor="#94A3B8"
            secureTextEntry={!showPassword}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.inputLabel}>Confirmar Nova Senha</Text>
          <TextInput
            style={styles.input}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Repita a nova senha"
            placeholderTextColor="#94A3B8"
            secureTextEntry={!showPassword}
          />
        </View>

        <TouchableOpacity
          style={styles.togglePasswordBtn}
          onPress={() => setShowPassword(!showPassword)}
        >
          <Text style={styles.togglePasswordText}>
            {showPassword ? 'Ocultar senhas' : 'Ver senhas digitadas'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.savePasswordBtn, submittingPassword && styles.savePasswordBtnDisabled]}
          onPress={handleChangePassword}
          disabled={submittingPassword}
          activeOpacity={0.8}
        >
          {submittingPassword ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <Text style={styles.savePasswordBtnText}>Atualizar Senha</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Botão de Sair */}
      <View style={styles.logoutContainer}>
        <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.8}>
          <AppIcon name="logout" size={18} color="#DC2626" />
          <Text style={styles.logoutBtnText}>Encerrar Sessão</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 32 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  menuButton: {
    padding: 6,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1E293B',
  },
  profileCard: {
    margin: 16,
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  avatarLarge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#2C3E7F',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarLargeText: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '800',
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 4,
  },
  userRole: {
    fontSize: 13,
    color: '#64748B',
    marginBottom: 12,
  },
  creaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#C7D2FE',
  },
  creaNumber: {
    fontSize: 13,
    fontWeight: '700',
    color: '#2C3E7F',
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 16,
  },
  infoList: {
    width: '100%',
    gap: 14,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    color: '#94A3B8',
    marginBottom: 1,
  },
  infoValue: {
    fontSize: 14,
    color: '#1E293B',
    fontWeight: '600',
  },
  sectionCard: {
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: '#FFF',
    borderRadius: 14,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },
  sectionDesc: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 18,
    marginBottom: 14,
  },
  syncStatsRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
    justifyContent: 'space-between',
  },
  syncStat: {
    alignItems: 'center',
  },
  syncStatLabel: {
    fontSize: 10,
    color: '#94A3B8',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  syncStatValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E293B',
  },
  syncButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2C3E7F',
    paddingVertical: 11,
    borderRadius: 8,
    gap: 8,
  },
  syncButtonDisabled: {
    opacity: 0.6,
  },
  syncButtonText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
  formGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#1E293B',
  },
  togglePasswordBtn: {
    marginBottom: 14,
    alignSelf: 'flex-start',
  },
  togglePasswordText: {
    fontSize: 12,
    color: '#2C3E7F',
    fontWeight: '600',
  },
  savePasswordBtn: {
    backgroundColor: '#1E293B',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  savePasswordBtnDisabled: {
    opacity: 0.6,
  },
  savePasswordBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  logoutContainer: {
    marginHorizontal: 16,
    marginTop: 4,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 8,
  },
  logoutBtnText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: '700',
  },
});
