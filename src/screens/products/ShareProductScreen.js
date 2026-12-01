import { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, StyleSheet, Alert, Share } from 'react-native';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import ShareCard from '../../components/ShareCard';
import PrimaryButton from '../../components/PrimaryButton';
import { colors } from '../../constants/theme';
import { useAuth } from '../../hooks/AuthContext';
import { useLanguage } from '../../hooks/LanguageContext';
import { photoUrl } from '../../services/products';
import * as Location from 'expo-location';

export default function ShareProductScreen({ route }) {
  const { product } = route.params;
  const { user } = useAuth();
  const { t } = useLanguage();
  const shotRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [place, setPlace] = useState(product.place || '');

  useEffect(() => {
    if (place || product.latitude == null) return;
    Location.reverseGeocodeAsync({ latitude: product.latitude, longitude: product.longitude })
      .then(([addr]) => {
        if (!addr) return;
        const label = [addr.district || addr.subregion || addr.city, addr.region].filter(Boolean).join(', ');
        if (label) setPlace(label);
      })
      .catch(() => {});
  }, []);

  const shown = { ...product, place };

  const seller = {
    name: user?.name,
    phone: user?.prefs?.phone,
    telegram: user?.prefs?.telegram,
  };

  async function share() {
    setBusy(true);
    try {
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert(t('shareUnavailable'));
        return;
      }
      const uri = await shotRef.current.capture();
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: t('shareCard') });
    } catch (e) {
      Alert.alert(t('shareFailed'), e.message);
    } finally {
      setBusy(false);
    }
  }

 async function shareText() {
    const hasLocation = product.latitude != null && product.longitude != null;
    const lines = [`${product.name} - $${Number(product.price).toFixed(2)} / ${t('unit_' + product.unit)}`];
    if (product.description) lines.push(product.description);
    if (hasLocation) {
        if (place) lines.push(`${t('location')}: ${place}`);
      lines.push(`https://www.google.com/maps/search/?api=1&query=${product.latitude},${product.longitude}`);
    }
    if (seller.phone) lines.push(`${t('phoneShort')}: ${seller.phone}`);
    if (seller.telegram) lines.push(`Telegram: ${seller.telegram}`);
    try {
      await Share.share({ message: lines.join('\n') });
    } catch (e) {
      Alert.alert(t('shareFailed'), e.message);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.hint}>{t('shareHint')}</Text>
      <ViewShot ref={shotRef} options={{ format: 'png', quality: 1 }} style={styles.shot}>
        <ShareCard
          product={shown}
          photoUri={product.photoId ? photoUrl(product.photoId) : null}
          seller={seller}
        />
      </ViewShot>
      {!seller.phone && !seller.telegram ? <Text style={styles.warn}>{t('contactTip')}</Text> : null}
      <PrimaryButton title={busy ? t('preparing') : t('share')} onPress={busy ? undefined : share} />
      <PrimaryButton title={t('shareText')} variant="outlined" onPress={shareText} />
      <Text style={styles.hint}>{t('mapTip')}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 14, backgroundColor: colors.background },
  hint: { fontSize: 14, color: colors.textMuted },
  shot: { backgroundColor: colors.background, padding: 12 },
  warn: { fontSize: 14, color: colors.danger },
});