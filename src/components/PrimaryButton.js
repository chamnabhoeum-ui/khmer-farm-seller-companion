import { useMemo } from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { useTheme } from '../hooks/ThemeContext';

export default function PrimaryButton({ title, onPress, variant = 'filled' }) {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const outlined = variant === 'outlined';
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.base, outlined ? styles.outlined : styles.filled, pressed && { opacity: 0.85 }]}
    >
      <Text style={[styles.text, outlined ? styles.textOutlined : styles.textFilled]}>{title}</Text>
    </Pressable>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    base: { minHeight: 52, borderRadius: 14, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
    filled: { backgroundColor: colors.primary },
    outlined: { backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.primary },
    text: { fontSize: 17, fontWeight: '600' },
    textFilled: { color: '#FFFFFF' },
    textOutlined: { color: colors.primary },
  });