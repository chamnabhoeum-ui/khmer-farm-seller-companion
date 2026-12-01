import { View, Text, Image, Alert, Linking, ScrollView, StyleSheet } from 'react-native';
import PrimaryButton from '../../components/PrimaryButton';
import { colors } from '../../constants/theme';
import { photoUrl, deleteProduct } from '../../services/products';
import { useLanguage } from '../../hooks/LanguageContext';

export default function ProductDetailScreen({ route, navigation }) {
  const { product } = route.params;
  const { t } = useLanguage();
  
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
      <PrimaryButton title={t('shareCard')} onPress={() => navigation.navigate('ShareProduct', { product })} /> 
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 12, backgroundColor: colors.background },
  photo: { width: '100%', height: 220, borderRadius: 16 },
  noPhoto: { backgroundColor: colors.placeholder, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 26, fontWeight: '700', color: colors.text },
  price: { fontSize: 20, fontWeight: '600', color: colors.primaryDark },
  muted: { fontSize: 15, color: colors.textMuted },
  body: { fontSize: 16, color: colors.text },
});