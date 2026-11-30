import { useState } from 'react';
import { Text, View, Pressable, ScrollView, StyleSheet } from 'react-native';
import TextField from '../../components/TextField';
import PrimaryButton from '../../components/PrimaryButton';
import { colors } from '../../constants/theme';
import { useAuth } from '../../hooks/AuthContext';
import { createProduct } from '../../services/products';

const CATEGORIES = ['Fruit', 'Vegetables', 'Handmade', 'Other'];
const UNITS = ['kg', 'piece', 'bag', 'bunch'];

function Chips({ options, value, onChange }) {
  return (
    <View style={styles.chips}>
      {options.map((o) => (
        <Pressable key={o} onPress={() => onChange(o)} style={[styles.chip, value === o && styles.chipActive]}>
          <Text style={[styles.chipText, value === o && styles.chipTextActive]}>{o}</Text>
        </Pressable>
      ))}
    </View>
  );
}
export default function AddProductScreen({ navigation }) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Fruit');
  const [unit, setUnit] = useState('kg');
  const [price, setPrice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function save() {
    setError('');
    const priceNumber = parseFloat(price);
    if (!name.trim()) return setError('Please enter the product name.');
    if (isNaN(priceNumber) || priceNumber < 0) return setError('Please enter a valid price.');
    setBusy(true);
    try {
      await createProduct(user.$id, { name: name.trim(), category, unit, price: priceNumber });
      navigation.goBack();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <TextField label="Product name" value={name} onChangeText={setName} placeholder="e.g. Mangoes" />
      <Text style={styles.label}>Category</Text>
      <Chips options={CATEGORIES} value={category} onChange={setCategory} />
      <Text style={styles.label}>Sold by</Text>
      <Chips options={UNITS} value={unit} onChange={setUnit} />
      <TextField
        label="Price per unit ($)"
        value={price}
        onChangeText={setPrice}
        placeholder="0.00"
        keyboardType="decimal-pad"
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <PrimaryButton title={busy ? 'Saving...' : 'Save product'} onPress={busy ? undefined : save} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 16, backgroundColor: colors.background },
  label: { fontSize: 13, fontWeight: '600', color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingHorizontal: 16, height: 38, borderRadius: 19, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 14, fontWeight: '600', color: colors.text },
  chipTextActive: { color: '#FFFFFF' },
  error: { color: colors.danger, fontSize: 14 },
});