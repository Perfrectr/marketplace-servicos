import { useEffect, useState } from 'react';

import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { useLocalSearchParams, router } from 'expo-router';

import { supabase } from '../../../lib/supabase';
import { colors } from '../../../constants/colors';

export default function ServiceDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const [service, setService] = useState<any>(null);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const { data } = await supabase
      .from('service_requests')
      .select(`
        *,
        quotes(*)
      `)
      .eq('id', id)
      .single();

    setService(data);
    setQuotes(data?.quotes || []);
    setLoading(false);
  }

  async function acceptQuote(quoteId: string) {
    await supabase
      .from('quotes')
      .update({
        status: 'accepted',
      })
      .eq('id', quoteId);

    await supabase
      .from('service_requests')
      .update({
        status: 'accepted',
      })
      .eq('id', id);

    load();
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

  if (!service) {
    return (
      <View style={styles.loading}>
        <Text>Solicitação não encontrada.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>‹</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Solicitação</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.serviceTitle}>
          {service.title}
        </Text>

        <Text style={styles.status}>
          {service.status}
        </Text>

        <Text style={styles.description}>
          {service.description}
        </Text>

        {service.city && (
          <Text style={styles.info}>📍 {service.city}</Text>
        )}

        {service.address && (
          <Text style={styles.info}>🏠 {service.address}</Text>
        )}
      </View>

      <Text style={styles.sectionTitle}>
        Orçamentos recebidos
      </Text>

      {quotes.length === 0 ? (
        <Text style={styles.empty}>
          Ainda não existem orçamentos.
        </Text>
      ) : (
        quotes.map((quote) => (
          <View style={styles.quote} key={quote.id}>
            <Text style={styles.amount}>
              R$ {Number(quote.amount).toFixed(2)}
            </Text>

            <Text style={styles.quoteDescription}>
              {quote.description || 'Sem descrição.'}
            </Text>

            {quote.estimated_days && (
              <Text style={styles.days}>
                Prazo estimado: {quote.estimated_days} dias
              </Text>
            )}

            {quote.status === 'pending' && (
              <TouchableOpacity
                style={styles.accept}
                onPress={() => acceptQuote(quote.id)}
              >
                <Text style={styles.acceptText}>
                  Aceitar orçamento
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
    paddingTop: 55,
  },

  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },

  back: {
    fontSize: 40,
    marginRight: 10,
  },

  title: {
    fontSize: 25,
    fontWeight: '800',
  },

  card: {
    backgroundColor: colors.white,
    padding: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },

  serviceTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.text,
  },

  status: {
    alignSelf: 'flex-start',
    marginTop: 10,
    backgroundColor: '#DBEAFE',
    color: colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    fontWeight: '700',
  },

  description: {
    color: colors.textSecondary,
    lineHeight: 23,
    marginTop: 18,
  },

  info: {
    marginTop: 12,
    color: colors.text,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginTop: 30,
    marginBottom: 12,
  },

  empty: {
    color: colors.textSecondary,
  },

  quote: {
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },

  amount: {
    fontSize: 25,
    fontWeight: '800',
    color: colors.primary,
  },

  quoteDescription: {
    color: colors.textSecondary,
    marginTop: 8,
  },

  days: {
    color: colors.text,
    marginTop: 8,
  },

  accept: {
    height: 48,
    backgroundColor: colors.primary,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
  },

  acceptText: {
    color: colors.white,
    fontWeight: '800',
  },
});