import { useEffect, useState } from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { useTheme } from '../hooks/ThemeContext';
import { useLanguage } from '../hooks/LanguageContext';

export default function ShareCard({
  product,
  photos = [],
  seller,
  editable = false,
  removableUris = [],
  onAddPhoto,
  onRemovePhoto,
  onReview,
}) {

function FullPhoto({ uri, radius = 0 }) {
  const [ratio, setRatio] = useState(4 / 3);
  useEffect(() => {
    Image.getSize(
      uri,
      (w, h) => {
        if (w && h) setRatio(w / h);
      },
      () => {}
    );
  }, [uri]);
  return <Image source={{ uri }} style={{ width: '100%', aspectRatio: ratio, borderRadius: radius }} resizeMode="cover" />;
}
  const { t } = useLanguage();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const main = photos[0];
  const rest = photos.slice(1);
  const canAdd = editable && photos.length < 4;
  const showRow = rest.length > 0 || (canAdd && !!main);

  function RemoveButton({ uri }) {
    if (!editable || !removableUris.includes(uri)) return null;
    return (
      <Pressable onPress={() => onRemovePhoto(uri)} style={styles.removeBtn} hitSlop={8}>
        <Text style={styles.removeX}>✕</Text>
      </Pressable>
    );
  }

  return (
    <View style={styles.card}>
      {main ? (
        <View>
          <Pressable onPress={onReview}>
            <FullPhoto uri={main} />
          </Pressable>
          <RemoveButton uri={main} />
        </View>
      ) : editable ? (
        <Pressable onPress={onAddPhoto} style={[styles.photo, styles.noPhoto]}>
          <Ionicons name="camera" size={38} color={colors.primary} />
          <Text style={styles.noPhotoText}>{t('addPhoto')}</Text>
        </Pressable>
      ) : (
        <View style={[styles.photo, styles.noPhoto]}>
          <Text style={styles.noPhotoText}>{t('noPhoto')}</Text>
        </View>
      )}

            {showRow ? (
        <View style={styles.grid}>
          {rest.map((uri) => (
            <View key={uri} style={styles.gridItem}>
              <FullPhoto uri={uri} radius={12} />
              <RemoveButton uri={uri} />
            </View>
          ))}
          {canAdd ? (
            <Pressable onPress={onAddPhoto} style={[styles.gridItem, styles.addTile]}>
              <Ionicons name="add" size={36} color={colors.primary} />
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <Pressable onPress={onReview} style={styles.body}>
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
      </Pressable>
    </View>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: 20, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  photo: { width: '100%', height: 220 },
  noPhoto: { backgroundColor: colors.placeholder, alignItems: 'center', justifyContent: 'center', gap: 6 },
  noPhotoText: { color: colors.primary, fontSize: 16, fontWeight: '600' },
  thumbRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingTop: 8, flexWrap: 'wrap' },
  thumb: { width: 96, height: 76, borderRadius: 10 },
  addTile: { alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderStyle: 'dashed', borderColor: colors.primary, backgroundColor: colors.chipGreen },
  removeBtn: { position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(0,0,0,0.65)', alignItems: 'center', justifyContent: 'center' },
  removeX: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  body: { padding: 16, gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 },
  name: { flex: 1, fontSize: 24, fontWeight: '700', color: colors.text },
  price: { fontSize: 20, fontWeight: '700', color: colors.primary },
  meta: { fontSize: 14, color: colors.textMuted },
  desc: { fontSize: 15, color: colors.text },
  placeChip: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', backgroundColor: colors.chipGreen, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5 },
  placeText: { fontSize: 14, fontWeight: '600', color: colors.primaryDark },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 6 },
  seller: { fontSize: 16, fontWeight: '600', color: colors.text },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  contact: { fontSize: 15, color: colors.text },
    thumb: { width: 96, height: 76, borderRadius: 10, backgroundColor: colors.placeholder },
      grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 12, paddingTop: 8, alignItems: 'flex-start' },
  gridItem: { width: '48%' },
  addTile: { aspectRatio: 4 / 3, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderStyle: 'dashed', borderColor: colors.primary, backgroundColor: colors.chipGreen },
});