import { useEffect, useState } from 'react';


import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';

import { router } from 'expo-router';

import { supabase } from '../../lib/supabase';
import { colors } from '../../constants/colors';
import { useAuth } from '../context/AuthContext';

export default function ConfigureProfessional() {
  const { profile } = useAuth();

  const [description, setDescription] = useState('');
  const [experience, setExperience] = useState('');
  const [rate, setRate] = useState('');
  const [radius, setRadius] = useState('10');
  const [loading, setLoading] = useState(false);

  async function load() {
    if (!profile?.id) return;

    const { data } = await supabase
      .from('professional_profiles')
      .select('*')
      .eq('id', profile.id)
      .maybeSingle();

    if (data) {
      setDescription(data.description || '');
      setExperience(String(data.experience_years || ''));
      setRate(String(data.hourly_rate || ''));
      setRadius(String(data.service_radius || 10));
    }
  }

  useEffect(() => {
    load();
  }, [profile?.id]);

  async function save() {
    if (!profile?.id) return;

    setLoading(true);

    const { error } = await supabase
      .from('professional_profiles')
      .upsert({
        id: profile.id,
        description,
        experience_years: Number(experience) || 0,
        hourly_rate: Number(rate) || null,
        service_radius: Number(radius) || 10,
      });

    setLoading(false);

    if (error) {
      Alert.alert('Erro', error.message);
      return;
    }

    Alert.alert('Sucesso', 'Perfil atualizado.');
    router.back();
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>
        Perfil profissional
      </Text>

      <Text style={styles.label}>Sobre você</Text>

      <TextInput
        style={[styles.input, styles.textarea]}
        placeholder="Conte sobre sua experiência..."
        multiline
        value={description}
        onChangeText={setDescription}
      />

      <Text style={styles.label}>Anos de experiência</Text>

      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={experience}
        onChangeText={setExperience}
      />

      <Text style={styles.label}>
        Valor aproximado por hora
      </Text>

      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={rate}
        onChangeText={setRate}
        placeholder="Ex: 80"
      />

      <Text style={styles.label}>
        Raio de atendimento (km)
      </Text>

      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={radius}
        onChangeText={setRadius}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={save}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Salvando...' : 'Salvar perfil'}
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
    marginBottom: 25,
  },

  label: {
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 12,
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
    height: 54,
    backgroundColor: colors.primary,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
  },

  buttonText: {
    color: colors.white,
    fontWeight: '800',
  },
});