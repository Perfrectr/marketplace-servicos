import { useState } from 'react';

import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { router } from 'expo-router';

import { supabase } from '../../lib/supabase';
import { colors } from '../../constants/colors';

export default function Cadastro() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'client' | 'professional'>('client');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!name || !email || !password) {
      Alert.alert('Atenção', 'Preencha todos os campos.');
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        'Senha inválida',
        'A senha precisa ter pelo menos 6 caracteres.'
      );
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          role,
        },
      },
    });

    setLoading(false);

    if (error) {
      Alert.alert('Erro', error.message);
      return;
    }

    Alert.alert(
      'Conta criada',
      'Verifique seu email caso a confirmação esteja ativada.',
      [
        {
          text: 'Continuar',
          onPress: () => router.replace('/(auth)/login'),
        },
      ]
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.content}>
        <Text style={styles.title}>Criar conta</Text>

        <TextInput
          style={styles.input}
          placeholder="Nome completo"
          value={name}
          onChangeText={setName}
        />

        <TextInput
          style={styles.input}
          placeholder="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <TextInput
          style={styles.input}
          placeholder="Senha"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Text style={styles.label}>Eu quero:</Text>

        <View style={styles.roles}>
          <TouchableOpacity
            style={[
              styles.role,
              role === 'client' && styles.roleSelected,
            ]}
            onPress={() => setRole('client')}
          >
            <Text
              style={[
                styles.roleText,
                role === 'client' && styles.roleTextSelected,
              ]}
            >
              🏠 Contratar
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.role,
              role === 'professional' && styles.roleSelected,
            ]}
            onPress={() => setRole('professional')}
          >
            <Text
              style={[
                styles.roleText,
                role === 'professional' && styles.roleTextSelected,
              ]}
            >
              🧰 Trabalhar
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleRegister}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Criando...' : 'Criar minha conta'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },

  title: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 32,
  },

  input: {
    height: 54,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    marginBottom: 14,
  },

  label: {
    fontWeight: '700',
    color: colors.text,
    marginTop: 8,
    marginBottom: 12,
  },

  roles: {
    flexDirection: 'row',
    gap: 12,
  },

  role: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    backgroundColor: colors.white,
  },

  roleSelected: {
    borderColor: colors.primary,
    backgroundColor: '#EFF6FF',
  },

  roleText: {
    color: colors.textSecondary,
    fontWeight: '600',
  },

  roleTextSelected: {
    color: colors.primary,
  },

  button: {
    height: 54,
    backgroundColor: colors.primary,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 28,
  },

  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
});