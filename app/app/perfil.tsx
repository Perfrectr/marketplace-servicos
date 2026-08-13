import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { router } from 'expo-router';

import { colors } from '../../constants/colors';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { profile, signOut } = useAuth();

  async function logout() {
    await signOut();
    router.replace('/(auth)/login');
  }

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {profile?.name?.charAt(0)?.toUpperCase()}
        </Text>
      </View>

      <Text style={styles.name}>{profile?.name}</Text>

      <Text style={styles.email}>{profile?.email}</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Tipo de conta</Text>
        <Text style={styles.value}>
          {profile?.role === 'professional'
            ? 'Profissional'
            : 'Cliente'}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Cidade</Text>
        <Text style={styles.value}>
          {profile?.city || 'Não informada'}
        </Text>
      </View>

      {profile?.role === 'professional' && (
        <TouchableOpacity
          style={styles.button}
          onPress={() =>
            router.push('/(app)/configurar-profissional')
          }
        >
          <Text style={styles.buttonText}>
            Configurar perfil profissional
          </Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={styles.logout}
        onPress={logout}
      >
        <Text style={styles.logoutText}>Sair da conta</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 24,
    paddingTop: 70,
    alignItems: 'center',
  },

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 40,
    fontWeight: '800',
    color: colors.primary,
  },

  name: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
    marginTop: 15,
  },

  email: {
    color: colors.textSecondary,
    marginTop: 5,
  },

  card: {
    width: '100%',
    backgroundColor: colors.white,
    borderRadius: 15,
    padding: 18,
    marginTop: 15,
    borderWidth: 1,
    borderColor: colors.border,
  },

  label: {
    fontSize: 12,
    color: colors.textSecondary,
  },

  value: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 5,
    color: colors.text,
  },

  button: {
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: 14,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },

  buttonText: {
    color: colors.white,
    fontWeight: '800',
  },

  logout: {
    marginTop: 25,
  },

  logoutText: {
    color: colors.danger,
    fontWeight: '700',
  },
});