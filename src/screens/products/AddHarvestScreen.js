import { useState } from 'react';
import { ScrollView, Text, StyleSheet } from 'react-native';
import TextField from '../../components/TextField';
import PrimaryButton from '../../components/PrimaryButton';
import { useMemo } from 'react';
import { useTheme } from '../../hooks/ThemeContext';
import { useAuth } from '../../hooks/AuthContext';
import { useLanguage } from '../../hooks/LanguageContext';
import { addHarvest } from '../../services/products';

export default function AddHarvestScreen({ route, navigation }) {
  const { product } = route.params;
  const { user } = useAuth();
  const { t } = useLanguage();
  const [qty, setQty] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const current = product.stock || 0;
  const amount = parseFloat(qty) || 0;
  const unit = t('unit_' + product.unit);
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  async function save() {
    setError('');
    if (!(amount > 0)) return setError(t('enterQuantity'));
    setBusy(true);
    try {
      await addHarvest(user.$id, product, amount, note.trim());
      navigation.goBack();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.muted}>{t('inStock')}: {current} {unit}</Text>
      <TextField label={`${t('harvestQuantity')} (${unit})`} value={qty} onChangeText={setQty} placeholder="0" keyboardType="decimal-pad" />
      <TextField label={t('noteOptional')} value={note} onChangeText={setNote} maxLength={200} />
      <Text style={styles.after}>{t('stockAfter')}: {current + amount} {unit}</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton title={busy ? t('saving') : t('saveHarvest')} onPress={busy ? undefined : save} />
    </ScrollView>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  container: { padding: 20, gap: 14, backgroundColor: colors.background },
  name: { fontSize: 24, fontWeight: '700', color: colors.text },
  muted: { fontSize: 15, color: colors.textMuted },
  after: { fontSize: 15, fontWeight: '600', color: colors.primaryDark, backgroundColor: colors.chipGreen, borderRadius: 12, padding: 12 },
  error: { color: colors.danger, fontSize: 14 },
});