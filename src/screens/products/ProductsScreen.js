import { useCallback, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet, Pressable } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import ProductCard from '../../components/ProductCard';
import PrimaryButton from '../../components/PrimaryButton';
import { useMemo } from 'react';
import { useTheme } from '../../hooks/ThemeContext';
import { useAuth } from '../../hooks/AuthContext';
import { listProducts, photoUrl } from '../../services/products';
import { useLanguage } from '../../hooks/LanguageContext';

export default function ProductsScreen({ navigation }) {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { t } = useLanguage();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      listProducts(user.$id)
        .then((rows) => {
          if (active) {
            setProducts(rows);
            setError('');
          }
        })
        .catch((e) => active && setError(e.message))
        .finally(() => active && setLoading(false));
      return () => {
        active = false;
      };
    }, [user.$id])
  );
  return (
    <View style={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.$id}
          contentContainerStyle={{ gap: 12 }}
          renderItem={({ item }) => (
            <Pressable onPress={() => navigation.navigate('ProductDetail', { product: item })}>
              <ProductCard
                name={item.name}
                price={item.price}
               	unit={t('unit_' + item.unit)}
                photoUri={item.photoId ? photoUrl(item.photoId) : null}
                location={item.latitude != null ? `${item.latitude.toFixed(3)}, ${item.longitude.toFixed(3)}` : null}
              />
            </Pressable>
          )}
          ListEmptyComponent={<Text style={styles.empty}>{t('noProducts')}. Tap {t('addProduct')} to create your first one.</Text>}
        />
      )}
      <PrimaryButton title={t('addProduct')} onPress={() => navigation.navigate('AddProduct')} />
    </View>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 12, backgroundColor: colors.background },
  title: { fontSize: 26, fontWeight: '700', color: colors.text },
  error: { color: colors.danger },
  empty: { color: colors.textMuted, fontSize: 15, marginTop: 8 },
});