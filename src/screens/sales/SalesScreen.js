import { useCallback, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useMemo } from 'react';
import { useTheme } from '../../hooks/ThemeContext';
import { useAuth } from '../../hooks/AuthContext';
import { useLanguage } from '../../hooks/LanguageContext';
import { listSales } from '../../services/products';

export default function SalesScreen() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      listSales(user.$id)
        .then((rows) => active && (setSales(rows), setError('')))
        .catch((e) => active && setError(e.message))
        .finally(() => active && setLoading(false));
      return () => { active = false; };
    }, [user.$id])
  );

  const now = new Date();
  const monthSales = sales.filter((s) => {
    const d = new Date(s.$createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const sum = (list) => list.reduce((acc, s) => acc + s.total, 0);

  return (
    <View style={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.summary}>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryLabel}>{t('income')} · {t('thisMonth')}</Text>
          <Text style={styles.summaryNumber}>${sum(monthSales).toFixed(2)}</Text>
          <Text style={styles.summaryLabel}>{monthSales.length} {t('salesCount')}</Text>
        </View>
        <View style={styles.summaryBox}>
          <Text style={styles.summaryLabel}>{t('income')} · {t('allTime')}</Text>
          <Text style={styles.summaryNumber}>${sum(sales).toFixed(2)}</Text>
          <Text style={styles.summaryLabel}>{sales.length} {t('salesCount')}</Text>
        </View>
      </View>
      <Text style={styles.section}>{t('allSales')}</Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <FlatList
          data={sales}
          keyExtractor={(item) => item.$id}
          contentContainerStyle={{ gap: 8 }}
          ListEmptyComponent={<Text style={styles.muted}>{t('noSales')}</Text>}
          renderItem={({ item }) => (
            <View style={styles.row}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.rowTitle}>{item.productName}{item.buyer ? ` · ${item.buyer}` : ''}</Text>
                <Text style={styles.muted}>
                  {item.quantity} {t('unit_' + item.unit)} × ${item.price.toFixed(2)} · {new Date(item.$createdAt).toLocaleDateString()}
                </Text>
              </View>
              <Text style={styles.rowTotal}>${item.total.toFixed(2)}</Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 12, backgroundColor: colors.background },
  error: { color: colors.danger },
  summary: { flexDirection: 'row', gap: 12 },
  summaryBox: { flex: 1, backgroundColor: colors.primary, borderRadius: 18, padding: 14, gap: 2 },
  summaryLabel: { fontSize: 12, color: '#FFFFFF', opacity: 0.9 },
  summaryNumber: { fontSize: 26, fontWeight: '700', color: '#FFFFFF' },
  section: { fontSize: 16, fontWeight: '700', color: colors.text },
  muted: { fontSize: 13, color: colors.textMuted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 12 },
  rowTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  rowTotal: { fontSize: 16, fontWeight: '700', color: colors.text },
});