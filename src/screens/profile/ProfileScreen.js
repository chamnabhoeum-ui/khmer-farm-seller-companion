import { useEffect, useMemo, useState } from 'react';
import { Text, ScrollView, StyleSheet, View, Image, Pressable, Alert, Modal, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import PrimaryButton from '../../components/PrimaryButton';
import TextField from '../../components/TextField';
import { useAuth } from '../../hooks/AuthContext';
import { useLanguage } from '../../hooks/LanguageContext';
import { useTheme } from '../../hooks/ThemeContext';
import { uploadPhoto, photoUrl } from '../../services/products';
import { getNotificationsEnabled, setNotificationsEnabled } from '../../services/notifications';

function SettingRow({ icon, label, right, onPress, last, styles, colors }) {
  const content = (
    <View style={[styles.settingRow, !last && styles.settingDivider]}>
      <View style={styles.iconBox}>
        <Ionicons name={icon} size={20} color={colors.primaryDark} />
      </View>
      <Text style={styles.settingLabel}>{label}</Text>
      {right}
    </View>
  );
  return onPress ? <Pressable onPress={onPress}>{content}</Pressable> : content;
}

export default function ProfileScreen() {
  const { user, logOut, saveContact, saveAvatar } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const { colors, dark, setDark } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [phone, setPhone] = useState(user?.prefs?.phone || '');
  const [telegram, setTelegram] = useState(user?.prefs?.telegram || '');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [editing, setEditing] = useState(false);
  const [notif, setNotif] = useState(true);

  useEffect(() => {
    getNotificationsEnabled().then(setNotif);
  }, []);

  function toggleNotif(on) {
    setNotif(on);
    setNotificationsEnabled(on).catch(() => {});
  }

  async function save() {
    setBusy(true);
    setMessage('');
    try {
      await saveContact(phone.trim(), telegram.trim());
      setMessage(t('contactSaved'));
      setEditing(false);
    } catch (e) {
      setMessage(e.message);
    } finally {
      setBusy(false);
    }
  }

  function cancelEdit() {
    setPhone(user?.prefs?.phone || '');
    setTelegram(user?.prefs?.telegram || '');
    setMessage('');
    setEditing(false);
  }

  function editPhoto() {
    Alert.alert(t('profilePhoto'), '', [
      { text: t('takePhoto'), onPress: () => pickAvatar(true) },
      { text: t('chooseGallery'), onPress: () => pickAvatar(false) },
      { text: t('cancel'), style: 'cancel' },
    ]);
  }

  function chooseLanguage() {
    Alert.alert(t('language'), '', [
      { text: 'English', onPress: () => setLang('en') },
      { text: 'ខ្មែរ', onPress: () => setLang('km') },
      { text: t('cancel'), style: 'cancel' },
    ]);
  }

  function confirmLogOut() {
    Alert.alert(t('logOut'), t('logOutConfirm'), [
      { text: t('cancel'), style: 'cancel' },
      { text: t('logOut'), style: 'destructive', onPress: logOut },
    ]);
  }

  async function pickAvatar(fromCamera) {
    const perm = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setMessage(t('permissionNeeded'));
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

  const switchProps = { trackColor: { true: colors.primary, false: colors.border }, thumbColor: '#FFFFFF' };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.titleRow}>
        <Text style={styles.title}>{t('profile')}</Text>
        <Pressable onPress={editing ? cancelEdit : () => setEditing(true)} hitSlop={10}>
          <Text style={styles.editBtn}>{editing ? t('cancel') : t('edit')}</Text>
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
          <Text style={styles.editText}>{user?.prefs?.avatarId ? t('editPhoto') : t('addPhoto')}</Text>
        </Pressable>
      ) : null}
      <Text style={styles.name}>{user?.name}</Text>
      <Text style={styles.email}>{user?.email}</Text>

      {editing ? (
        <>
          <TextField label={t('phone')} value={phone} onChangeText={setPhone} placeholder="e.g. 012 345 678" keyboardType="phone-pad" />
          <TextField label={t('telegram')} value={telegram} onChangeText={setTelegram} placeholder="@username" autoCapitalize="none" />
          <PrimaryButton title={busy ? t('saving') : t('saveContact')} onPress={busy ? undefined : save} />
        </>
      ) : (
        <View style={styles.contactCard}>
          <View style={styles.contactRow}>
            <Ionicons name="call-outline" size={20} color={colors.primary} />
            <View>
              <Text style={styles.label}>{t('phone')}</Text>
              <Text style={styles.value}>{user?.prefs?.phone || t('notSet')}</Text>
            </View>
          </View>
          <View style={styles.contactRow}>
            <Ionicons name="paper-plane-outline" size={20} color={colors.primary} />
            <View>
              <Text style={styles.label}>{t('telegram')}</Text>
              <Text style={styles.value}>{user?.prefs?.telegram || t('notSet')}</Text>
            </View>
          </View>
        </View>
      )}
      {message ? <Text style={styles.message}>{message}</Text> : null}

      <View style={styles.sectionHeader}>
        <Ionicons name="settings-outline" size={20} color={colors.text} />
        <Text style={styles.sectionTitle}>{t('settings')}</Text>
      </View>
      <View style={styles.settingsCard}>
        <SettingRow
          icon="notifications-outline"
          label={t('notifications')}
          styles={styles}
          colors={colors}
          right={<Switch value={notif} onValueChange={toggleNotif} {...switchProps} />}
        />
        <SettingRow
          icon={dark ? 'moon-outline' : 'sunny-outline'}
          label={t('darkMode')}
          styles={styles}
          colors={colors}
          right={<Switch value={dark} onValueChange={setDark} {...switchProps} />}
        />
        <SettingRow
          last
          icon="globe-outline"
          label={t('language')}
          styles={styles}
          colors={colors}
          onPress={chooseLanguage}
          right={
            <View style={styles.langRight}>
              <Text style={styles.langValue}>{lang === 'km' ? 'ខ្មែរ' : 'English'}</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </View>
          }
        />
      </View>

      <PrimaryButton title={t('logOut')} variant="outlined" onPress={confirmLogOut} />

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

const makeStyles = (colors) =>
  StyleSheet.create({
    container: { padding: 20, gap: 14, backgroundColor: colors.background, paddingBottom: 40 },
    titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    title: { fontSize: 26, fontWeight: '700', color: colors.text },
    editBtn: { fontSize: 17, fontWeight: '600', color: colors.primary },
    avatarWrap: { alignItems: 'center' },
    avatar: { width: 110, height: 110, borderRadius: 55 },
    avatarEmpty: { backgroundColor: colors.chipGreen, alignItems: 'center', justifyContent: 'center' },
    initial: { fontSize: 44, fontWeight: '700', color: colors.primaryDark },
    editLink: { alignSelf: 'center', paddingVertical: 6, paddingHorizontal: 12 },
    editText: { fontSize: 16, fontWeight: '600', color: colors.primary },
    name: { fontSize: 20, fontWeight: '600', color: colors.text, textAlign: 'center' },
    email: { fontSize: 15, color: colors.textMuted, textAlign: 'center' },
    message: { color: colors.textMuted, fontSize: 14 },
    contactCard: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 14, gap: 14 },
    contactRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    label: { fontSize: 13, color: colors.textMuted },
    value: { fontSize: 17, fontWeight: '600', color: colors.text },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
    sectionTitle: { fontSize: 18, fontWeight: '700', color: colors.text },
    settingsCard: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 16, paddingHorizontal: 14 },
    settingRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60 },
    settingDivider: { borderBottomWidth: 1, borderBottomColor: colors.border },
    iconBox: { width: 36, height: 36, borderRadius: 10, backgroundColor: colors.chipGreen, alignItems: 'center', justifyContent: 'center' },
    settingLabel: { flex: 1, fontSize: 16, color: colors.text },
    langRight: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    langValue: { fontSize: 15, color: colors.textMuted },
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.9)', justifyContent: 'center', alignItems: 'center' },
    bigPhoto: { width: '100%', height: '80%' },
  });