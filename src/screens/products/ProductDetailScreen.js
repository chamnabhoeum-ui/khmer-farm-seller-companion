import { View, Text, Image, Alert, Linking, ScrollView, StyleSheet } from 'react-native';
import PrimaryButton from '../../components/PrimaryButton';
import { useMemo } from 'react';
import { useTheme } from '../../hooks/ThemeContext';
import { useLanguage } from '../../hooks/LanguageContext';
import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { photoUrl, deleteProduct, getProduct, listHarvests } from '../../services/products';

export default function ProductDetailScreen({ route, navigation }) {
  const [product, setProduct] = useState(route.params.product);
  const [harvests, setHarvests] = useState([]);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      getProduct(route.params.product.$id).then((p) => active && setProduct(p)).catch(() => {});
      listHarvests(route.params.product.$id).then((h) => active && setHarvests(h)).catch(() => {});
      return () => { active = false; };
    }, [route.params.product.$id])
  );
  const { t } = useLanguage();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  
  function confirmDelete() {
    Alert.alert(t('deleteProduct'), `${t('deleteConfirm')} "${product.name}"?`, [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteProduct(product);
            navigation.goBack();
          } catch (e) {
            Alert.alert(t('couldNotDelete'), e.message);
          }
        },
      },
    ]);
  }

  function openMaps() {
    Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${product.latitude},${product.longitude}`);
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {product.photoId ? (
        <Image
          source={{ uri: photoUrl(product.photoId) }}
          style={styles.photo}
          onError={(e) => console.log('Image error:', e.nativeEvent.error, photoUrl(product.photoId))}
        />
      ) : (
        <View style={[styles.photo, styles.noPhoto]}>
          <Text style={styles.muted}>{t('noPhoto')}</Text>
        </View>
      )}
      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.price}>${product.price.toFixed(2)} / {t('unit_' + product.unit)}</Text>
      <View style={styles.stockCard}>
        <Text style={styles.muted}>{t('inStock')}</Text>
        <Text style={styles.stockNumber}>{product.stock || 0} {t('unit_' + product.unit)}</Text>
      </View>
      <PrimaryButton title={t('recordSale')} onPress={() => navigation.navigate('RecordSale', { product })} />
      <PrimaryButton title={t('addHarvest')} variant="outlined" onPress={() => navigation.navigate('AddHarvest', { product })} />
      <Text style={styles.muted}>{t('category')}: {t('cat_' + product.category)}</Text>
      {product.description ? <Text style={styles.body}>{product.description}</Text> : null}
      {product.latitude != null ? (
        <View style={{ gap: 8 }}>
          <Text style={styles.muted}>
            {t('location')}: {product.latitude.toFixed(4)}, {product.longitude.toFixed(4)}
          </Text>
          <PrimaryButton title={t('openInMaps')} variant="outlined" onPress={openMaps} />
        </View>
      ) : null}
      <PrimaryButton title={t('deleteProduct')} variant="outlined" onPress={confirmDelete} />

      <Text style={styles.sectionTitle}>{t('harvestHistory')}</Text>
      {harvests.length === 0 ? <Text style={styles.muted}>{t('noHarvests')}</Text> : null}
      {harvests.map((h) => (
        <View key={h.$id} style={styles.logRow}>
          <Text style={styles.body}>+{h.quantity} {t('unit_' + product.unit)}{h.note ? ` · ${h.note}` : ''}</Text>
          <Text style={styles.muted}>{new Date(h.$createdAt).toLocaleDateString()}</Text>
        </View>
      ))}

      <PrimaryButton title={t('shareCard')} onPress={() => navigation.navigate('ShareProduct', { product })} /> 
    </ScrollView>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  container: { padding: 20, gap: 12, backgroundColor: colors.background },
  photo: { width: '100%', height: 220, borderRadius: 16 },
  noPhoto: { backgroundColor: colors.placeholder, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 26, fontWeight: '700', color: colors.text },
  price: { fontSize: 20, fontWeight: '600', color: colors.primaryDark },
  muted: { fontSize: 15, color: colors.textMuted },
  body: { fontSize: 16, color: colors.text },
  stockCard: { backgroundColor: colors.chipGreen, borderRadius: 14, padding: 14, gap: 2 },
  stockNumber: { fontSize: 24, fontWeight: '700', color: colors.primaryDark },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: 8 },
  logRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 10 },
});