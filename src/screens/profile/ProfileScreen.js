import { useState } from 'react';
import { Text, ScrollView, StyleSheet, View, Image, Pressable, Alert, Modal } from 'react-native';
import PrimaryButton from '../../components/PrimaryButton';
import TextField from '../../components/TextField';
import { colors } from '../../constants/theme';
import { useAuth } from '../../hooks/AuthContext';
import * as ImagePicker from 'expo-image-picker';
import { uploadPhoto, photoUrl } from '../../services/products';

export default function ProfileScreen() {
  const { user, logOut, saveContact, saveAvatar } = useAuth();
  const [phone, setPhone] = useState(user?.prefs?.phone || '');
  const [telegram, setTelegram] = useState(user?.prefs?.telegram || '');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [editing, setEditing] = useState(false);

  async function save() {
    setBusy(true);
    setMessage('');
    setEditing(false);
    try {
      await saveContact(phone.trim(), telegram.trim());
      setMessage('Contact info saved.');
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }
  function editPhoto() {
    Alert.alert('Profile photo', 'Choose where the photo comes from', [
      { text: 'Take photo', onPress: () => pickAvatar(true) },
      { text: 'Choose from gallery', onPress: () => pickAvatar(false) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  function confirmLogOut() {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logOut },
    ]);
  }

  function cancelEdit() {
    setPhone(user?.prefs?.phone || '');
    setTelegram(user?.prefs?.telegram || '');
    setMessage('');
    setEditing(false);
  }
 
  async function pickAvatar(fromCamera) {
    const perm = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setMessage('Permission is needed to choose a photo.');
      return;
    }
    const opts = { allowsEditing: true, aspect: [1, 1], quality: 0.6 };
    const result = fromCamera
      ? await ImagePicker.launchCameraAsync(opts)
      : await ImagePicker.launchImageLibraryAsync(opts);
    if (result.canceled) return;
    setBusy(true);
    setMessage('');
    try {
      const fileId = await uploadPhoto(user.$id, result.assets[0]);
      await saveAvatar(fileId);
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.titleRow}>
        <Text style={styles.title}>Profile</Text>
        <Pressable onPress={editing ? cancelEdit : () => setEditing(true)} hitSlop={10}>
          <Text style={styles.editBtn}>{editing ? 'Cancel' : 'Edit'}</Text>
        </Pressable>
      </View>
      <View style={styles.avatarWrap}>
        {user?.prefs?.avatarId ? (
          <Pressable onPress={() => setViewing(true)}>
            <Image source={{ uri: photoUrl(user.prefs.avatarId) }} style={styles.avatar} />
          </Pressable>
        ) : (
          <View style={[styles.avatar, styles.avatarEmpty]}>
            <Text style={styles.initial}>{user?.name?.[0]?.toUpperCase()}</Text>
          </View>
        )}
      </View>
      {editing ? (
        <Pressable onPress={editPhoto} style={styles.editLink}>
          <Text style={styles.editText}>{user?.prefs?.avatarId ? 'Edit photo' : 'Add photo'}</Text>
        </Pressable>
      ) : null}
      <Text style={styles.name}>{user?.name}</Text>
      <Text style={styles.email}>{user?.email}</Text>

      {editing ? (
        <>
          <TextField label="Phone number" value={phone} onChangeText={setPhone} placeholder="e.g. 012 345 678" keyboardType="phone-pad" />
          <TextField label="Telegram username" value={telegram} onChangeText={setTelegram} placeholder="@username" autoCapitalize="none" />
          <PrimaryButton title={busy ? 'Saving...' : 'Save contact info'} onPress={busy ? undefined : save} />
        </>
      ) : (
        <View style={styles.contactCard}>
          <Text style={styles.label}>Phone number</Text>
          <Text style={styles.value}>{user?.prefs?.phone || 'Not set'}</Text>
          <Text style={styles.label}>Telegram</Text>
          <Text style={styles.value}>{user?.prefs?.telegram || 'Not set'}</Text>
        </View>
      )}
      {message ? <Text style={styles.message}>{message}</Text> : null}
      <PrimaryButton title="Log out" variant="outlined" onPress={confirmLogOut} />
      {user?.prefs?.avatarId ? (
        <Modal visible={viewing} transparent animationType="fade" onRequestClose={() => setViewing(false)}>
          <Pressable style={styles.overlay} onPress={() => setViewing(false)}>
            <Image source={{ uri: photoUrl(user.prefs.avatarId) }} style={styles.bigPhoto} resizeMode="contain" />
          </Pressable>
        </Modal>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 12, backgroundColor: colors.background },
  title: { fontSize: 26, fontWeight: '700', color: colors.text },
  name: { fontSize: 20, fontWeight: '600', color: colors.text },
  email: { fontSize: 15, color: colors.textMuted, marginBottom: 8 },
  message: { color: colors.textMuted, fontSize: 14 },
  avatarWrap: { alignItems: 'center' },
  avatar: { width: 110, height: 110, borderRadius: 55 },
  avatarEmpty: { backgroundColor: colors.chipGreen, alignItems: 'center', justifyContent: 'center' },
  initial: { fontSize: 44, fontWeight: '700', color: colors.primaryDark },
  editLink: { alignSelf: 'center', paddingVertical: 6, paddingHorizontal: 12 },
  editText: { fontSize: 16, fontWeight: '600', color: colors.primary },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
  bigPhoto: { width: '100%', height: '80%' },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  editBtn: { fontSize: 17, fontWeight: '600', color: colors.primary },
  contactCard: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 14, gap: 4 },
  label: { fontSize: 13, color: colors.textMuted },
  value: { fontSize: 17, fontWeight: '600', color: colors.text, marginBottom: 8 },
  name: { fontSize: 20, fontWeight: '600', color: colors.text, textAlign: 'center' },
  email: { fontSize: 15, color: colors.textMuted, marginBottom: 8, textAlign: 'center' },
});