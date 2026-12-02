import { useState } from 'react';
import { Text, View, Pressable, ScrollView, Image, Alert, StyleSheet } from 'react-native';
import TextField from '../../components/TextField';
import PrimaryButton from '../../components/PrimaryButton';
import { useMemo } from 'react';
import { useTheme } from '../../hooks/ThemeContext';
import { useAuth } from '../../hooks/AuthContext';
import { createProduct, uploadPhoto } from '../../services/products';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location'; 
import { useLanguage } from '../../hooks/LanguageContext';

const CATEGORIES = ['Fruit', 'Vegetables', 'Handmade', 'Other'];
const UNITS = ['kg', 'piece', 'bag', 'bunch'];

function Chips({ options, value, onChange, prefix }) {
  const { t } = useLanguage();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  return (
    <View style={styles.chips}>
      {options.map((o) => (
        <Pressable key={o} onPress={() => onChange(o)} style={[styles.chip, value === o && styles.chipActive]}>
          <Text style={[styles.chipText, value === o && styles.chipTextActive]}>{t(prefix + o)}</Text>
        </Pressable>
      ))}
    </View>
  );
}
export default function AddProductScreen({ navigation }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Fruit');
  const [unit, setUnit] = useState('kg');
  const [price, setPrice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [place, setPlace] = useState(null);
  const [description, setDescription] = useState('');
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  async function save() {
    setError('');
    const priceNumber = parseFloat(price);
    if (!name.trim()) return setError(t('enterName'));
    if (isNaN(priceNumber) || priceNumber < 0) return setError(t('validPrice'));
    setBusy(true);
    try {
      const data = { name: name.trim(), category, unit, price: priceNumber, description: description.trim() };
      if (photo) data.photoId = await uploadPhoto(user.$id, photo);
      if (place) {
        data.latitude = place.latitude;
        data.longitude = place.longitude;
        data.place = place.label;
      }
      await createProduct(user.$id, data);
      navigation.goBack();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

    async function useMyLocation() {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Location permission needed', 'Please allow location access to tag where your product comes from.');
      return;
    }
    const pos = await Location.getCurrentPositionAsync({});
    const { latitude, longitude } = pos.coords;
    let label = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
    try {
      const [addr] = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (addr) {
        label = [addr.district || addr.subregion, addr.region].filter(Boolean).join(', ') || label;
      }
    } catch (e) {}
    setPlace({ latitude, longitude, label });
  }

  async function takePhoto() {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Camera permission needed', 'Please allow camera access to take a product photo.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.6 });
    if (!result.canceled) setPhoto(result.assets[0]);
  }

  async function chooseFromGallery() {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.6 });
    if (!result.canceled) setPhoto(result.assets[0]);
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <TextField label={t('productName')} value={name} onChangeText={setName} placeholder="e.g. Mangoes" />
      <Text style={styles.label}>{t('category')}</Text>
      <Chips options={CATEGORIES} value={category} onChange={setCategory} prefix="cat_" />
      <Text style={styles.label}>{t('soldBy')}</Text>
      <Chips options={UNITS} value={unit} onChange={setUnit} prefix="unit_" />
      <TextField
        label={t('pricePerUnit')}
        value={price}
        onChangeText={setPrice}
        placeholder="0.00"
        keyboardType="decimal-pad"
      />
      <TextField label={t('descriptionOptional')} value={description} onChangeText={setDescription} placeholder="e.g. Sweet, picked this morning" maxLength={300} />
      <PrimaryButton title={t('useLocation')} variant="outlined" onPress={useMyLocation} />
      {place ? <Text style={styles.placeText}>{t('locationSaved')} {place.label}</Text> : null}

      {photo ? (
        <Image source={{ uri: photo.uri }} style={styles.preview} />
      ) : (
        <View style={[styles.preview, styles.previewEmpty]}>
          <Text style={styles.previewText}>{t('noPhotoYet')}</Text>
        </View>
      )}
      <View style={styles.photoButtons}>
        <View style={{ flex: 1 }}><PrimaryButton 	title={t('takePhoto')} variant="outlined" onPress={takePhoto} /></View>
        <View style={{ flex: 1 }}><PrimaryButton title={t('chooseGallery')} variant="outlined" onPress={chooseFromGallery} /></View>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton title={busy ? t('saving') : t('saveProduct')} onPress={busy ? undefined : save} />
    </ScrollView>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  container: { padding: 20, gap: 16, backgroundColor: colors.background },
  label: { fontSize: 13, fontWeight: '600', color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 16, height: 38, borderRadius: 19, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 14, fontWeight: '600', color: colors.text },
  chipTextActive: { color: '#FFFFFF' },
  error: { color: colors.danger, fontSize: 14 },
  preview: { height: 180, width: '100%', borderRadius: 16 },
  previewEmpty: { backgroundColor: colors.placeholder, alignItems: 'center', justifyContent: 'center' },
  previewText: { color: colors.textMuted },
  photoButtons: { flexDirection: 'row', gap: 12 },
  placeText: { color: colors.textMuted, fontSize: 14 },
});