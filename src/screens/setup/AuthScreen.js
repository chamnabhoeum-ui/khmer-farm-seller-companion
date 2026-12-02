import { useState } from 'react';
import { Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TextField from '../../components/TextField';
import PrimaryButton from '../../components/PrimaryButton';
import { useMemo } from 'react';
import { useTheme } from '../../hooks/ThemeContext';
import { useAuth } from '../../hooks/AuthContext';
import LanguageToggle from '../../components/LanguageToggle';
import { useLanguage } from '../../hooks/LanguageContext';

export default function AuthScreen() {
  const { signUp, logIn } = useAuth();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { t } = useLanguage();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const isSignUp = mode === 'signup';

  async function submit() {
    setError('');
    if (!email.trim() || !password) {
      setError(t('pleaseEnterEmailAndPassword'));
      return;
    }
    if (isSignUp && !name.trim()) {
      setError(t('pleaseEnterYourName'));
      return;
    }
    if (isSignUp && password.length < 8) {
      setError(t('passwordTooShort'));
      return;
    }
    setBusy(true);
    try {
      if (isSignUp) await signUp(name.trim(), email.trim(), password);
      else await logIn(email.trim(), password);
    } catch (e) {
      setError(e.code === 401 ? t('wrongLogin') : e.code === 409 ? t('emailUsed') : e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <LanguageToggle />
        <Text style={styles.title}>{isSignUp ? t('createAccount') : t('welcomeBack')}</Text>
        <Text style={styles.subtitle}>{t('appName')}</Text>

        {isSignUp && <TextField label={t('yourName')} value={name} onChangeText={setName} placeholder={t('yourNamePlaceholder')} />}
        <TextField
          label={t('email')}
          value={email}
          onChangeText={setEmail}
          placeholder={t('emailPlaceholder')}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextField
          label={t('password')}
          value={password}
          onChangeText={setPassword}
          placeholder={t('passwordHint')}
          secureTextEntry
          autoCapitalize="none"
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <PrimaryButton title={busy ? 	t('pleaseWait') : isSignUp ? t('signUp') : t('logIn')} onPress={busy ? undefined : submit} />

        <Pressable onPress={() => { setError(''); setMode(isSignUp ? 'login' : 'signup'); }}>
          <Text style={styles.switch}>
            {mode === 'login' ? t('noAccount') : t('haveAccount')}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const makeStyles = (colors) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  container: { padding: 24, paddingTop: 56, gap: 16 },
  title: { fontSize: 28, fontWeight: '700', color: colors.text, marginTop: 8 },
  subtitle: { fontSize: 15, color: colors.textMuted, marginBottom: 8 },
  error: { color: colors.danger, fontSize: 14 },
  switch: { textAlign: 'center', color: colors.primary, fontSize: 15, fontWeight: '600', marginTop: 8 },
});