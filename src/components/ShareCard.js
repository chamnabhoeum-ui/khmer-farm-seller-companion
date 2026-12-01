import { View, Text, Image, StyleSheet } from 'react-native';
import { colors } from '../constants/theme';
import { useLanguage } from '../hooks/LanguageContext';
import { Ionicons } from '@expo/vector-icons';

export default function ShareCard({ product, photoUri, seller }) {
  const { t } = useLanguage();

  return (
    <View style={styles.card}>
      {photoUri ? (
        <Image source={{ uri: photoUri }} style={styles.photo} />
      ) : (
        <View style={[styles.photo, styles.noPhoto]}>
          <Text style={styles.noPhotoText}>{t('noPhoto')}</Text>
        </View>
      )}
      <View style={styles.body}>
        <View style={styles.row}>
          <Text style={styles.name}>{product.name}</Text>
          <Text style={styles.price}>${Number(product.price).toFixed(2)} / {t('unit_' + product.unit)}</Text>
        </View>
        <Text style={styles.meta}>{t('cat_' + product.category)}</Text>
        {product.description ? <Text style={styles.desc}>{product.description}</Text> : null}
        {product.place ? (
          <View style={styles.placeChip}>
            <Ionicons name="location-sharp" size={16} color={colors.primaryDark} />
            <Text style={styles.placeText}>{product.place}</Text>
          </View>
        ) : null}
        <View style={styles.divider} />
        <Text style={styles.seller}>{seller.name}</Text>
        {seller.phone ? (
          <View style={styles.contactRow}>
            <Ionicons name="call" size={16} color={colors.primary} />
            <Text style={styles.contact}>{seller.phone}</Text>
          </View>
        ) : null}
        {seller.telegram ? (
          <View style={styles.contactRow}>
            <Ionicons name="paper-plane" size={16} color={colors.primary} />
            <Text style={styles.contact}>{seller.telegram}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  photo: { width: '100%', height: 220 },
  noPhoto: { backgroundColor: colors.placeholder, alignItems: 'center', justifyContent: 'center' },
  noPhotoText: { color: colors.primary, fontSize: 16 },
  body: { padding: 16, gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 },
  name: { flex: 1, fontSize: 24, fontWeight: '700', color: colors.text },
  price: { fontSize: 20, fontWeight: '700', color: colors.primary },
  meta: { fontSize: 14, color: colors.textMuted },
  desc: { fontSize: 15, color: colors.text },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 6 },
  seller: { fontSize: 16, fontWeight: '600', color: colors.text },
  contact: { fontSize: 15, color: colors.text },
  placeChip: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', backgroundColor: colors.chipGreen, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5 },
  placeText: { fontSize: 14, fontWeight: '600', color: colors.primaryDark },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});