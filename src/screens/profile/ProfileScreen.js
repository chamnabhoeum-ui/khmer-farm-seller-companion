import { useState } from 'react';
import { Text, ScrollView, StyleSheet } from 'react-native';
import PrimaryButton from '../../components/PrimaryButton';
import TextField from '../../components/TextField';
import { colors } from '../../constants/theme';
import { useAuth } from '../../hooks/AuthContext';

export default function ProfileScreen() {
  const { user, logOut, saveContact } = useAuth();
  const [phone, setPhone] = useState(user?.prefs?.phone || '');
  const [telegram, setTelegram] = useState(user?.prefs?.telegram || '');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    setMessage('');
    try {
      await saveContact(phone.trim(), telegram.trim());
      setMessage('Contact info saved.');
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Profile</Text>
      <Text style={styles.name}>{user?.name}</Text>
      <Text style={styles.email}>{user?.email}</Text>

      <TextField label="Phone number" value={phone} onChangeText={setPhone} placeholder="e.g. 012 345 678" keyboardType="phone-pad" />
      <TextField label="Telegram username" value={telegram} onChangeText={setTelegram} placeholder="@username" autoCapitalize="none" />
      {message ? <Text style={styles.message}>{message}</Text> : null}
      <PrimaryButton title={busy ? 'Saving...' : 'Save contact info'} onPress={busy ? undefined : save} />
      <PrimaryButton title="Log out" variant="outlined" onPress={logOut} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 12, backgroundColor: colors.background },
  title: { fontSize: 26, fontWeight: '700', color: colors.text },
  name: { fontSize: 20, fontWeight: '600', color: colors.text },
  email: { fontSize: 15, color: colors.textMuted, marginBottom: 8 },
  message: { color: colors.textMuted, fontSize: 14 },
});