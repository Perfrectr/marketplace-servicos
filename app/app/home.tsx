import { useEffect, useState } from 'react';

import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { router } from 'expo-router';

import { supabase } from '../../lib/supabase';
import { colors } from '../../constants/colors';
import { categories } from '../../constants/categories';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { profile, signOut } = useAuth();

  const [search, setSearch] = useState('');
  const [professionals, setProfessionals] = useState<any[]>([]);

  async function loadProfessionals() {
    const { data } = await supabase
      .from('profiles')
      .select(`
        *,
        professional_profiles(*)
      `)
      .eq('role', 'professional')
      .limit(10);

    setProfessionals(data || []);
  }

  useEffect(() => {
    loadProfessionals();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={professionals}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <View>
                <Text style={styles.greeting}>Olá, {profile?.name}</Text>
                <Text style={styles.subtitle}>
                  O que precisa resolver hoje?
                </Text>
              </View>

              <TouchableOpacity onPress={signOut}>
                <Text style={styles.logout}>Sair</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.search}
              placeholder="Buscar profissional ou serviço..."
              placeholderTextColor={colors.textLight}
              value={search}
              onChangeText={setSearch}
            />

            <Text style={styles.sectionTitle}>Categorias</Text>

            <FlatList
              data={categories}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.category}
                  onPress={() =>
                    router.push(
                      `/(app)/profissionais?categoria=${item.name}`
                    )
                  }
                >
                  <Text style={styles.categoryIcon}>{item.icon}</Text>
                  <Text style={styles.categoryText}>
                    {item.name}
                  </Text>
                </TouchableOpacity>
              )}
            />

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>
                Profissionais disponíveis
              </Text>

              <TouchableOpacity
                onPress={() => router.push('/(app)/profissionais')}
              >
                <Text style={styles.seeAll}>Ver todos</Text>
              </TouchableOpacity>
            </View>
          </>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.professional}
            onPress={() =>
              router.push(`/(app)/profissional/${item.id}`)
            }
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {item.name?.charAt(0)?.toUpperCase()}
              </Text>
            </View>

            <View style={styles.professionalInfo}>
              <Text style={styles.professionalName}>
                {item.name}
              </Text>

              <Text style={styles.location}>
                {item.city || 'Localização não informada'}
              </Text>

              <Text style={styles.rating}>
                ⭐{' '}
                {item.professional_profiles?.rating || 'Novo'}
              </Text>
            </View>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>
              Nenhum profissional encontrado
            </Text>

            <Text style={styles.emptyText}>
              Os profissionais cadastrados aparecerão aqui.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    padding: 20,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },

  greeting: {
    fontSize: 25,
    fontWeight: '800',
    color: colors.text,
  },

  subtitle: {
    color: colors.textSecondary,
    marginTop: 4,
  },

  logout: {
    color: colors.danger,
    fontWeight: '600',
  },

  search: {
    height: 54,
    backgroundColor: colors.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    marginBottom: 26,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 14,
  },

  category: {
    width: 100,
    height: 100,
    backgroundColor: colors.white,
    borderRadius: 18,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },

  categoryIcon: {
    fontSize: 30,
    marginBottom: 8,
  },

  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 30,
  },

  seeAll: {
    color: colors.primary,
    fontWeight: '700',
  },

  professional: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: colors.white,
    borderRadius: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },

  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.primary,
  },

  professionalInfo: {
    marginLeft: 14,
    flex: 1,
  },

  professionalName: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text,
  },

  location: {
    color: colors.textSecondary,
    marginTop: 5,
  },

  rating: {
    color: colors.text,
    marginTop: 5,
    fontWeight: '600',
  },

  empty: {
    paddingVertical: 50,
    alignItems: 'center',
  },

  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },

  emptyText: {
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
  },
});