import { useEffect, useState } from 'react';

import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useLocalSearchParams, router } from 'expo-router';

import { supabase } from '../../lib/supabase';
import { colors } from '../../constants/colors';

export default function Professionals() {
  const params = useLocalSearchParams<{
    categoria?: string;
  }>();

  const [search, setSearch] = useState('');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);

    let query = supabase
      .from('profiles')
      .select(`
        *,
        professional_profiles(*)
      `)
      .eq('role', 'professional');

    if (search) {
      query = query.ilike('name', `%${search}%`);
    }

    const { data } = await query;

    setData(data || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [search]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>‹</Text>
        </TouchableOpacity>

        <Text style={styles.title}>
          {params.categoria || 'Profissionais'}
        </Text>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Pesquisar..."
        value={search}
        onChangeText={setSearch}
      />

      {loading ? (
        <ActivityIndicator
          color={colors.primary}
          style={{ marginTop: 40 }}
        />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() =>
                router.push(`/(app)/profissional/${item.id}`)
              }
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {item.name?.charAt(0)?.toUpperCase()}
                </Text>
              </View>

              <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>

                <Text style={styles.location}>
                  {item.city || 'Local não informado'}
                </Text>

                <Text style={styles.rating}>
                  ⭐{' '}
                  {item.professional_profiles?.rating || 'Novo'}
                  {'  '}
                  ({item.professional_profiles?.total_reviews || 0})
                </Text>

                {item.professional_profiles?.verified && (
                  <Text style={styles.verified}>
                    ✓ Profissional verificado
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>
              Nenhum profissional encontrado.
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: 55,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },

  back: {
    fontSize: 38,
    color: colors.text,
    marginRight: 12,
  },

  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
  },

  search: {
    height: 52,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    marginHorizontal: 20,
    paddingHorizontal: 16,
    marginBottom: 16,
  },

  list: {
    padding: 20,
  },

  card: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },

  avatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },

  avatarText: {
    color: colors.primary,
    fontSize: 24,
    fontWeight: '800',
  },

  info: {
    flex: 1,
    marginLeft: 14,
  },

  name: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
  },

  location: {
    color: colors.textSecondary,
    marginTop: 4,
  },

  rating: {
    marginTop: 6,
    color: colors.text,
  },

  verified: {
    color: colors.success,
    fontWeight: '700',
    marginTop: 5,
  },

  empty: {
    textAlign: 'center',
    color: colors.textSecondary,
    marginTop: 40,
  },
});