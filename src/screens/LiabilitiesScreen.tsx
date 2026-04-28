// src/screens/LiabilitiesScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { Colors, Fonts, Radius, Spacing } from '../theme';
import { BackHeader, GradientButton, SectionLabel } from '../components';
import { useStore, LiabilityItem } from '../store';
import { formatINRFull } from '../utils';

export default function LiabilitiesScreen() {
  const nav = useNavigation();
  const liabilities = useStore((s) => s.liabilities);
  const addLiability = useStore((s) => s.addLiability);
  const updateLiability = useStore((s) => s.updateLiability);
  const deleteLiability = useStore((s) => s.deleteLiability);
  const getTotalLiabilities = useStore((s) => s.getTotalLiabilities);

  const [modalVisible, setModalVisible] = useState(false);
  const [editItem, setEditItem] = useState<LiabilityItem | null>(null);
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');

  const openAdd = () => {
    setEditItem(null);
    setLabel('');
    setAmount('');
    setModalVisible(true);
  };

  const openEdit = (item: LiabilityItem) => {
    setEditItem(item);
    setLabel(item.label);
    setAmount(String(item.amount));
    setModalVisible(true);
  };

  const handleSave = () => {
    if (!label.trim() || !amount || parseFloat(amount) <= 0) {
      Alert.alert('fill everything bestie 😅');
      return;
    }
    if (editItem) {
      updateLiability(editItem.id, { label: label.trim(), amount: parseFloat(amount) });
    } else {
      addLiability({ label: label.trim(), amount: parseFloat(amount) });
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setModalVisible(false);
  };

  const handleDelete = (id: string, lbl: string) => {
    Alert.alert('remove liability?', `"${lbl}" will be deleted`, [
      { text: 'keep it', style: 'cancel' },
      {
        text: 'remove 🗑️',
        style: 'destructive',
        onPress: () => {
          deleteLiability(id);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        },
      },
    ]);
  };

  const LIABILITY_ICONS = ['💳', '🏦', '📄', '🚗', '🏠', '📱', '💊', '🎓'];

  return (
    <View style={styles.container}>
      <BackHeader
        title="liabilities 💳"
        onBack={() => nav.goBack()}
        right={
          <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
            <Text style={styles.addBtnText}>+ add</Text>
          </TouchableOpacity>
        }
      />

      {/* Total */}
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>total liabilities</Text>
        <Text style={styles.totalVal}>{formatINRFull(getTotalLiabilities())}</Text>
        <Text style={styles.totalHint}>keep this low fr 📉</Text>
      </View>

      <FlatList
        data={liabilities}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🎉</Text>
            <Text style={styles.emptyText}>zero liabilities — you're living rent free!</Text>
          </View>
        }
        renderItem={({ item, index }) => (
          <TouchableOpacity
            style={styles.item}
            onPress={() => openEdit(item)}
            onLongPress={() => handleDelete(item.id, item.label)}
            activeOpacity={0.75}
          >
            <View style={styles.itemIcon}>
              <Text style={{ fontSize: 22 }}>
                {LIABILITY_ICONS[index % LIABILITY_ICONS.length]}
              </Text>
            </View>
            <View style={styles.itemInfo}>
              <Text style={styles.itemLabel}>{item.label}</Text>
              <Text style={styles.itemHint}>tap to edit · long press to delete</Text>
            </View>
            <Text style={styles.itemAmt}>-{formatINRFull(item.amount)}</Text>
          </TouchableOpacity>
        )}
      />

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>
              {editItem ? 'edit liability ✏️' : 'add liability 💳'}
            </Text>
            <SectionLabel>label</SectionLabel>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. Credit Card, Home Loan, EMI..."
              placeholderTextColor={Colors.muted}
              value={label}
              onChangeText={setLabel}
            />
            <SectionLabel style={{ marginTop: 14 }}>amount (₹)</SectionLabel>
            <TextInput
              style={styles.modalInput}
              placeholder="e.g. 25000"
              placeholderTextColor={Colors.muted}
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelText}>cancel</Text>
              </TouchableOpacity>
              <GradientButton
                label="save ✓"
                onPress={handleSave}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  addBtn: {
    backgroundColor: Colors.red + '20',
    borderWidth: 1,
    borderColor: Colors.red + '55',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  addBtnText: { fontSize: 12, color: Colors.red, ...Fonts.bold },
  totalCard: {
    margin: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.red + '33',
    padding: Spacing.lg,
    alignItems: 'center',
  },
  totalLabel: { fontSize: 12, color: Colors.muted, ...Fonts.medium },
  totalVal: { fontSize: 32, ...Fonts.extrabold, color: Colors.red, marginTop: 4 },
  totalHint: { fontSize: 12, color: Colors.muted, marginTop: 4 },
  list: { paddingHorizontal: Spacing.lg, paddingBottom: 40, gap: 10 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    gap: 12,
  },
  itemIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.red + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: { flex: 1 },
  itemLabel: { fontSize: 15, ...Fonts.semibold, color: Colors.text },
  itemHint: { fontSize: 10, color: Colors.muted, marginTop: 2 },
  itemAmt: { fontSize: 16, ...Fonts.bold, color: Colors.red },
  empty: { paddingTop: 60, alignItems: 'center', gap: 10 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { fontSize: 14, color: Colors.muted, textAlign: 'center' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: Spacing.xl,
    gap: 10,
    paddingBottom: 40,
  },
  modalTitle: { fontSize: 20, ...Fonts.bold, color: Colors.text, marginBottom: 8 },
  modalInput: {
    backgroundColor: Colors.surface2,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: 14,
    color: Colors.text,
    fontSize: 15,
  },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 8 },
  cancelBtn: {
    flex: 1,
    backgroundColor: Colors.surface2,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cancelText: { color: Colors.muted, fontSize: 15, ...Fonts.semibold },
});
