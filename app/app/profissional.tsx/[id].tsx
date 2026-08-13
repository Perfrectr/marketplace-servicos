import { useEffect, useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { useLocalSearchParams, router } from 'expo-router';

import { supabase } from '../../../lib/supabase';
import { colors } from '../../../constants/colors';

export default function ProfessionalProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [professional, setProfessional] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [favorite, setFavorite] = useState(false);

  async function load() {
    const { data } = await supabase
      .from('profiles')
      .select(`
        *,
        professional_profiles(*)
      `)
      .eq('id', id)
      .single();

    setProfessional(data);
    setLoading(false);
  }

  async function toggleFavorite() {
    const { data: userData } = await supabase.auth.getUser();

    const userId = userData.user?.id;

    if (!userId || !id) return;

    if (favorite) {
      await supabase
        .from('favorites')
        .delete()
        .eq('client_id', userId)
        .eq('professional_id', id);

      setFavorite(false);
    } else {
      await supabase.from('favorites').insert({
        client_id: userId,
        professional_id: id,
      });

      setFavorite(true);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!professional) {
    return (
      <View style={styles.loading}>
        <Text>Profissional não encontrado.</Text>
      </View>
    );
  }

  const details = professional.professional_profiles;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.top}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>‹</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={toggleFavorite}>
          <Text style={styles.favorite}>
            {favorite ? '♥' : '♡'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.profile}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {professional.name?.charAt(0)?.toUpperCase()}
          </Text>
        </View>

        <Text style={styles.name}>{professional.name}</Text>

        {details?.verified && (
          <Text style={styles.verified}>
            ✓ Profissional verificado
          </Text>
        )}

        <Text style={styles.location}>
          📍 {professional.city || 'Local não informado'}
        </Text>

        <Text style={styles.rating}>
          ⭐ {details?.rating || 'Novo'} ·{' '}
          {details?.total_reviews || 0} avaliações
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sobre o profissional</Text>

        <Text style={styles.description}>
          {details?.description ||
            professional.bio ||
            'Este profissional ainda não adicionou uma descrição.'}
        </Text>
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>
            {details?.experience_years || 0}
          </Text>
          <Text style={styles.statLabel}>anos experiência</Text>
        </View>

        <View style={styles.stat}>
          <Text style={styles.statValue}>
            {details?.total_services || 0}
          </Text>
          <Text style={styles.statLabel}>serviços</Text>
        </View>

        <View style={styles.stat}>
          <Text style={styles.statValue}>
            {details?.service_radius || 10} km
          </Text>
          <Text style={styles.statLabel}>atendimento</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={() =>
          router.push(`/(app)/servico/novo?professional=${id}`)
        }
      >
        <Text style={styles.primaryButtonText}>
          Solicitar orçamento
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() =>
          Alert.alert(
            'Em breve',
            'O chat será ativado na próxima etapa.'
          )
        }
      >
        <Text style={styles.secondaryButtonText}>
          Conversar com profissional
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

  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  top: {
    paddingTop: 50,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  back: {
    fontSize: 40,
    color: colors.text,
  },

  favorite: {
    fontSize: 32,
    color: colors.danger,
  },

  profile: {
    alignItems: 'center',
    padding: 20,
  },

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },

  avatarText: {
    color: colors.primary,
    fontSize: 38,
    fontWeight: '800',
  },

  name: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.text,
    marginTop: 16,
  },

  verified: {
    color: colors.success,
    fontWeight: '700',
    marginTop: 6,
  },

  location: {
    color: colors.textSecondary,
    marginTop: 8,
  },

  rating: {
    color: colors.text,
    marginTop: 8,
    fontWeight: '600',
  },

  section: {
    backgroundColor: colors.white,
    padding: 20,
    marginTop: 8,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 10,
  },

  description: {
    color: colors.textSecondary,
    lineHeight: 23,
  },

  stats: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    marginTop: 8,
    padding: 20,
  },

  stat: {
    flex: 1,
    alignItems: 'center',
  },

  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.text,
  },

  statLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 4,
  },

  primaryButton: {
    backgroundColor: colors.primary,
    margin: 20,
    marginBottom: 10,
    borderRadius: 14,
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
  },

  primaryButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '800',
  },

  secondaryButton: {
    marginHorizontal: 20,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 14,
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
  },

  secondaryButtonText: {
    color: colors.primary,
    fontWeight: '800',
  },
});