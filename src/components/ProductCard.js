import { View, Text, Image, StyleSheet } from 'react-native';
import { radius } from '../constants/theme';
import { useMemo } from 'react';
import { useTheme } from '../hooks/ThemeContext';

export default function ProductCard({ name, price, unit, stock, photoUri, location }) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={styles.card}>
      {photoUri ? <Image source={{ uri: photoUri }} style={styles.photo} /> : <View style={styles.photo} />}
      <View style={styles.info}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.price}>${price.toFixed(2)} / {unit}</Text>
        {stock != null && <Text style={styles.stock}>{stock} {unit} in stock</Text>}
        {location ? <Text style={styles.location}>Location: {location}</Text> : null}
      </View>
    </View>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  card: { flexDirection: 'row', gap: 14, backgroundColor: colors.card, borderRadius: radius.lg, padding: 12, borderWidth: 1, borderColor: '#E2E8DF' },
  photo: { width: 75, height: 75, borderRadius: radius.md, backgroundColor: colors.placeholder },
  info: { flex: 1, justifyContent: 'center', gap: 4 },
  name: { fontSize: 17, fontWeight: '600', color: colors.text },
  price: { fontSize: 15, color: colors.textMuted },
  stock: { alignSelf: 'flex-start', fontSize: 12, fontWeight: '600', color: colors.primaryDark, backgroundColor: colors.chipGreen, borderRadius: radius.sm, paddingHorizontal: 8, paddingVertical: 3 },
  location: { fontSize: 13, color: colors.textMuted },
});