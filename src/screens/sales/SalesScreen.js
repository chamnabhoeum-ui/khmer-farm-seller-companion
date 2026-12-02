import { useCallback, useMemo, useState } from 'react';
import {
  View, Text, FlatList, ActivityIndicator, StyleSheet, Pressable, Modal, Alert,
  LayoutAnimation, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import TextField from '../../components/TextField';
import PrimaryButton from '../../components/PrimaryButton';
import SwipeToDelete from '../../components/SwipeToDelete';
import FadeInView from '../../components/FadeInView';
import { useAuth } from '../../hooks/AuthContext';
import { useLanguage } from '../../hooks/LanguageContext';
import { useTheme } from '../../hooks/ThemeContext';
import { listSales, deleteSale, updateSale } from '../../services/products';
import { Ionicons } from '@expo/vector-icons';

export default function SalesScreen() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editing, setEditing] = useState(null);
  const [buyer, setBuyer] = useState('');
  const [qty, setQty] = useState('');
  const [price, setPrice] = useState('');
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  async function reload() {
    const rows = await listSales(user.$id);
    setSales(rows);
  }

  useFocusEffect(
    useCallback(() => {
      let active = true;
      setLoading(true);
      listSales(user.$id)
        .then((rows) => active && (setSales(rows), setError('')))
        .catch((e) => active && setError(e.message))
        .finally(() => active && setLoading(false));
      return () => { active = false; };
    }, [user.$id])
  );

  function openEdit(sale) {
    setEditing(sale);
    setBuyer(sale.buyer || '');
    setQty(String(sale.quantity));
    setPrice(String(sale.price));
    setFormError('');
  }

  async function saveEdit() {
    const quantity = parseFloat(qty) || 0;
    const unitPrice = parseFloat(price);
    if (!(quantity > 0)) return setFormError(t('enterQuantity'));
    if (isNaN(unitPrice) || unitPrice < 0) return setFormError(t('validPrice'));
    setBusy(true);
    try {
      await updateSale(editing, { buyer: buyer.trim(), quantity, price: unitPrice });
      await reload();
      setEditing(null);
    } catch (e) {
      if (e.message.startsWith('NOT_ENOUGH_STOCK')) {
        setFormError(`${t('notEnoughStock')} ${e.message.split(':')[1]}`);
      } else {
        setFormError(e.message);
      }
    } finally {
      setBusy(false);
    }
  }

  function confirmDelete(sale) {
    Alert.alert(t('deleteSale'), t('deleteSaleConfirm'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('delete'),
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteSale(sale);
            LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
            setSales((prev) => prev.filter((s) => s.$id !== sale.$id));
          } catch (e) {
            Alert.alert(t('couldNotDelete'), e.message);
          }
        },
      },
    ]);
  }

  const now = new Date();
  const monthSales = sales.filter((s) => {
    const d = new Date(s.$createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const sum = (list) => list.reduce((acc, s) => acc + s.total, 0);

  return (
    <View style={styles.container}>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <View style={styles.summary}>
        <View style={[styles.summaryBox, styles.monthBox]}>
          <View style={styles.boxHead}>
            <Ionicons name="calendar-outline" size={16} color="#FFFFFF" />
            <Text style={styles.monthLabel}>{t('income')} · {t('thisMonth')}</Text>
          </View>
          <Text style={styles.monthNumber}>${sum(monthSales).toFixed(2)}</Text>
          <Text style={styles.monthLabel}>{monthSales.length} {t('salesCount')}</Text>
        </View>
        <View style={[styles.summaryBox, styles.allBox]}>
          <View style={styles.boxHead}>
            <Ionicons name="wallet-outline" size={16} color={colors.primaryDark} />
            <Text style={styles.allLabel}>{t('income')} · {t('allTime')}</Text>
          </View>
          <Text style={styles.allNumber}>${sum(sales).toFixed(2)}</Text>
          <Text style={styles.allLabel}>{sales.length} {t('salesCount')}</Text>
        </View>
      </View>
      <Text style={styles.section}>{t('allSales')}</Text>
      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} />
      ) : (
        <FlatList
          data={sales}
          keyExtractor={(item) => item.$id}
          contentContainerStyle={{ gap: 8, paddingBottom: 20 }}
          ListEmptyComponent={<Text style={styles.muted}>{t('noSales')}</Text>}
          renderItem={({ item, index }) => (
            <FadeInView delay={Math.min(index, 8) * 50}>
              <SwipeToDelete label={t('delete')} onDelete={() => confirmDelete(item)}>
                <Pressable onPress={() => openEdit(item)} style={styles.row}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.rowTitle}>{item.productName}{item.buyer ? ` · ${item.buyer}` : ''}</Text>
                    <Text style={styles.muted}>
                      {item.quantity} {t('unit_' + item.unit)} × ${item.price.toFixed(2)} · {new Date(item.$createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                  <Text style={styles.rowTotal}>${item.total.toFixed(2)}</Text>
                </Pressable>
              </SwipeToDelete>
            </FadeInView>
          )}
        />
      )}

      <Modal visible={!!editing} transparent animationType="slide" onRequestClose={() => setEditing(null)}>
        <KeyboardAvoidingView style={styles.overlay} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <Pressable style={{ flex: 1 }} onPress={() => setEditing(null)} />
          <ScrollView style={styles.sheet} contentContainerStyle={{ gap: 12 }} keyboardShouldPersistTaps="handled">
            <Text style={styles.sheetTitle}>{t('editSale')}{editing ? ` · ${editing.productName}` : ''}</Text>
            <TextField label={t('buyerOptional')} value={buyer} onChangeText={setBuyer} maxLength={80} />
            <TextField label={t('saleQuantity')} value={qty} onChangeText={setQty} keyboardType="decimal-pad" />
            <TextField label={t('pricePerUnit')} value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
            {formError ? <Text style={styles.error}>{formError}</Text> : null}
            <PrimaryButton title={busy ? t('saving') : t('saveChanges')} onPress={busy ? undefined : saveEdit} />
            <PrimaryButton
              title={t('deleteSale')}
              variant="outlined"
              onPress={() => {
                const sale = editing;
                setEditing(null);
                confirmDelete(sale);
              }}
            />
            <PrimaryButton title={t('cancel')} variant="outlined" onPress={() => setEditing(null)} />
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const makeStyles = (colors) =>
  StyleSheet.create({
    container: { flex: 1, padding: 20, gap: 12, backgroundColor: colors.background },
    error: { color: colors.danger, fontSize: 14 },
    summary: { flexDirection: 'row', gap: 12 },
    summaryBox: { flex: 1, backgroundColor: colors.primary, borderRadius: 18, padding: 14, gap: 2 },
    summaryLabel: { fontSize: 12, color: '#FFFFFF', opacity: 0.9 },
    summaryNumber: { fontSize: 26, fontWeight: '700', color: '#FFFFFF' },
    section: { fontSize: 16, fontWeight: '700', color: colors.text },
    muted: { fontSize: 13, color: colors.textMuted },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 12 },
    rowTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
    rowTotal: { fontSize: 16, fontWeight: '700', color: colors.text },
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
    sheet: { maxHeight: '85%', backgroundColor: colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20 },
    sheetTitle: { fontSize: 20, fontWeight: '700', color: colors.text },
  });