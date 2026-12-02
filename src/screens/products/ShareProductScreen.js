import { useEffect, useRef, useState } from 'react';
import { ScrollView, Text, Image, StyleSheet, Alert, Share } from 'react-native';
import ViewShot from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import ShareCard from '../../components/ShareCard';
import PrimaryButton from '../../components/PrimaryButton';
import { useMemo } from 'react';
import { useTheme } from '../../hooks/ThemeContext';
import { useAuth } from '../../hooks/AuthContext';
import { useLanguage } from '../../hooks/LanguageContext';
import { photoUrl } from '../../services/products';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ShareProductScreen({ route }) {
  const { product } = route.params;
  const { user } = useAuth();
  const { t } = useLanguage();
  const shotRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(true);
  const [place, setPlace] = useState(product.place || '');
  const [extra, setExtra] = useState([]);
  const [previewUri, setPreviewUri] = useState(null);
  const [ratio, setRatio] = useState(0.7);
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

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

  const seller = {
    name: user?.name,
    phone: user?.prefs?.phone,
    telegram: user?.prefs?.telegram,
  };
  const shown = { ...product, place };
  const photos = [...(product.photoId ? [photoUrl(product.photoId)] : []), ...extra];

  async function pick(fromCamera) {
    const perm = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(t('permissionNeeded'));
      return;
    }
    const room = Math.max(1, 4 - photos.length);
    const result = fromCamera
      ? await ImagePicker.launchCameraAsync({ quality: 0.6 })
      : await ImagePicker.launchImageLibraryAsync({ quality: 0.6, allowsMultipleSelection: true, selectionLimit: room });
    if (result.canceled) return;
    const maxExtra = product.photoId ? 3 : 4;
    setExtra((prev) => [...prev, ...result.assets.map((a) => a.uri)].slice(0, maxExtra));
  }

  function addPhoto() {
    Alert.alert(t('addPhoto'), '', [
      { text: t('takePhoto'), onPress: () => pick(true) },
      { text: t('chooseGallery'), onPress: () => pick(false) },
      { text: t('cancel'), style: 'cancel' },
    ]);
  }

  function removePhoto(uri) {
    setExtra((prev) => prev.filter((u) => u !== uri));
  }

  async function openReview() {
    if (busy) return;
    setBusy(true);
    setEditing(false); // hide the + tiles and ✕ marks so they are not in the picture
    try {
      await sleep(150);
      const uri = await shotRef.current.capture();
      Image.getSize(uri, (w, h) => setRatio(w / h), () => {});
      setPreviewUri(uri);
    } catch (e) {
      Alert.alert(t('shareFailed'), e.message);
    } finally {
      setEditing(true);
      setBusy(false);
    }
  }

  async function shareImage() {
    try {
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert(t('shareUnavailable'));
        return;
      }
      await Sharing.shareAsync(previewUri, { mimeType: 'image/png', dialogTitle: t('shareCard') });
    } catch (e) {
      Alert.alert(t('shareFailed'), e.message);
    }
  }

  async function shareText() {
    const hasLocation = product.latitude != null && product.longitude != null;
    const lines = [`${product.name} - $${Number(product.price).toFixed(2)} / ${t('unit_' + product.unit)}`];
    if (product.description) lines.push(product.description);
    if (place) lines.push(`${t('location')}: ${place}`);
    if (hasLocation) lines.push(`https://www.google.com/maps/search/?api=1&query=${product.latitude},${product.longitude}`);
    if (seller.phone) lines.push(`${t('phoneShort')}: ${seller.phone}`);
    if (seller.telegram) lines.push(`Telegram: ${seller.telegram}`);
    try {
      await Share.share({ message: lines.join('\n') });
    } catch (e) {
      Alert.alert(t('shareFailed'), e.message);
    }
  }

  if (previewUri) {
    return (
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.hint}>{t('previewHint')}</Text>
        <Image source={{ uri: previewUri }} style={{ width: '100%', aspectRatio: ratio, borderRadius: 12 }} resizeMode="contain" />
        <PrimaryButton title={t('share')} onPress={shareImage} />
        <PrimaryButton title={t('backToEdit')} variant="outlined" onPress={() => setPreviewUri(null)} />
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.hint}>{t('cardTip')}</Text>
      <ViewShot ref={shotRef} options={{ format: 'png', quality: 1 }} style={styles.shot}>
        <ShareCard
          product={shown}
          photos={photos}
          seller={seller}
          editable={editing}
          removableUris={extra}
          onAddPhoto={addPhoto}
          onRemovePhoto={removePhoto}
          onReview={openReview}
        />
      </ViewShot>

      {!seller.phone && !seller.telegram ? <Text style={styles.warn}>{t('contactTip')}</Text> : null}
      <PrimaryButton title={busy ? t('preparing') : t('previewShare')} onPress={openReview} />
      <PrimaryButton title={t('shareText')} variant="outlined" onPress={shareText} />
      <Text style={styles.hint}>{t('mapTip')}</Text>
    </ScrollView>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  container: { padding: 20, gap: 14, backgroundColor: colors.background },
  hint: { fontSize: 14, color: colors.textMuted },
  shot: { backgroundColor: colors.background, padding: 12 },
  warn: { fontSize: 14, color: colors.danger },
});