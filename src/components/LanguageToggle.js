import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useMemo } from 'react';
import { useTheme } from '../hooks/ThemeContext';
import { useLanguage } from '../hooks/LanguageContext';

export default function LanguageToggle() {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { lang, setLang } = useLanguage();
  return (
    <View style={styles.row}>
      {[['en', 'English'], ['km', 'ខ្មែរ']].map(([code, label]) => (
        <Pressable key={code} onPress={() => setLang(code)} style={[styles.pill, lang === code && styles.pillOn]}>
          <Text style={[styles.text, lang === code && styles.textOn]}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  row: { flexDirection: 'row', alignSelf: 'flex-end', gap: 8 },
  pill: { paddingHorizontal: 14, height: 36, borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  pillOn: { borderColor: colors.primary, backgroundColor: colors.chipGreen },
  text: { fontSize: 14, color: colors.textMuted },
  textOn: { color: colors.primaryDark, fontWeight: '700' },
});