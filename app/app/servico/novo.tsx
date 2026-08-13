import { useState } from 'react';

import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';

import { useLocalSearchParams, router } from 'expo-router';

import { supabase } from '../../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../../components/colors';

export default function NewService() {
  const { professional } = useLocalSearchParams<{
    professional?: string;
  }>();

  const { session } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [budget, setBudget] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (!title || !description) {
      Alert.alert(
        'Atenção',
        'Informe o título e descreva o problema.'
      );
      return;
    }

    if (!session?.user?.id) return;

    setLoading(true);

    const { data, error } = await supabase
      .from('service_requests')
      .insert({
        client_id: session.user.id,
        professional_id: professional || null,
        title,
        description,
        city,
        address,
        budget: budget ? Number(budget) : null,
      })
      .select()
      .single();

    setLoading(false);

    if (error) {
      Alert.alert('Erro', error.message);
      return;
    }

    Alert.alert(
      'Solicitação enviada!',
      'Sua solicitação foi registrada.',
      [
        {
          text: 'Ver solicitação',
          onPress: () =>
            router.replace(`/(app)/servico/${data.id}`),
        },
      ]
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>Solicitar serviço</Text>

      <Text style={styles.label}>O que você precisa?</Text>

      <TextInput
        style={styles.input}
        placeholder="Ex: Chuveiro parou de funcionar"
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.label}>Descreva o problema</Text>

      <TextInput
        style={[styles.input, styles.textarea]}
        placeholder="Explique com detalhes o que aconteceu..."
        multiline
        value={description}
        onChangeText={setDescription}
      />

      <Text style={styles.label}>Cidade</Text>

      <TextInput
        style={styles.input}
        placeholder="Sua cidade"
        value={city}
        onChangeText={setCity}
      />

      <Text style={styles.label}>Endereço</Text>

      <TextInput
        style={styles.input}
        placeholder="Rua, número..."
        value={address}
        onChangeText={setAddress}
      />

      <Text style={styles.label}>
        Orçamento máximo (opcional)
      </Text>

      <TextInput
        style={styles.input}
        placeholder="R$ 0,00"
        keyboardType="numeric"
        value={budget}
        onChangeText={setBudget}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={submit}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Enviando...' : 'Enviar solicitação'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    padding: 20,
    paddingTop: 55,
  },

  title: {
    fontSize: 30,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 30,
  },

  label: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
    marginTop: 10,
  },

  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 16,
    minHeight: 52,
  },

  textarea: {
    height: 140,
    textAlignVertical: 'top',
  },

  button: {
    height: 56,
    backgroundColor: colors.primary,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
  },

  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '800',
  },
});