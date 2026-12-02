import { useState } from 'react';
import { ScrollView, Text, StyleSheet } from 'react-native';
import TextField from '../../components/TextField';
import PrimaryButton from '../../components/PrimaryButton';
import { useMemo } from 'react';
import { useTheme } from '../../hooks/ThemeContext';
import { useAuth } from '../../hooks/AuthContext';
import { useLanguage } from '../../hooks/LanguageContext';
import { recordSale } from '../../services/products';
import { notifyLowStock, LOW_STOCK } from '../../services/notifications';

export default function RecordSaleScreen({ route, navigation }) {
  const { product } = route.params;
  const { user } = useAuth();
  const { t } = useLanguage();
  const [buyer, setBuyer] = useState('');
  const [qty, setQty] = useState('');
  const [price, setPrice] = useState(String(product.price));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const stock = product.stock || 0;
  const quantity = parseFloat(qty) || 0;
  const unitPrice = parseFloat(price) || 0;
  const total = Math.round(quantity * unitPrice * 100) / 100;
  const unit = t('unit_' + product.unit);
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  async function save() {
    setError('');
    if (!(quantity > 0)) return setError(t('enterQuantity'));
    if (quantity > stock) return setError(`${t('notEnoughStock')} ${stock} ${unit}`);
    if (unitPrice < 0) return setError(t('validPrice'));
    setBusy(true);
    try {
        await recordSale(user.$id, product, { buyer: buyer.trim(), quantity, price: unitPrice });
      const left = Math.round((stock - quantity) * 100) / 100;
      if (left <= LOW_STOCK) {
        notifyLowStock(t('lowStockTitle'), `${product.name} — ${t('stockLeft')}: ${left} ${unit}`).catch(() => {});
      }
      navigation.goBack();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.name}>{product.name}</Text>
      <Text style={styles.muted}>{t('inStock')}: {stock} {unit}</Text>
      <TextField label={t('buyerOptional')} value={buyer} onChangeText={setBuyer} maxLength={80} />
      <TextField label={`${t('saleQuantity')} (${unit})`} value={qty} onChangeText={setQty} placeholder="0" keyboardType="decimal-pad" />
      <TextField label={t('pricePerUnit')} value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
      <Text style={styles.total}>{t('total')}: ${total.toFixed(2)}</Text>
      <Text style={styles.after}>{t('stockAfterSale')}: {stock - quantity} {unit}</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton title={busy ? t('saving') : t('saveSale')} onPress={busy ? undefined : save} />
    </ScrollView>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  container: { padding: 20, gap: 14, backgroundColor: colors.background },
  name: { fontSize: 24, fontWeight: '700', color: colors.text },
  muted: { fontSize: 15, color: colors.textMuted },
  total: { fontSize: 22, fontWeight: '700', color: colors.text },
  after: { fontSize: 15, fontWeight: '600', color: colors.primaryDark, backgroundColor: colors.chipGreen, borderRadius: 12, padding: 12 },
  error: { color: colors.danger, fontSize: 14 },
});