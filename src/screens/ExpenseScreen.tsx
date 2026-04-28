// src/screens/ExpenseScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { Colors, Fonts, Radius, Spacing } from '../theme';
import {
  BackHeader,
  GradientButton,
  Pill,
  SectionLabel,
  Card,
} from '../components';
import { NumPad } from '../components/NumPad';
import { useStore, ExpenseCategory, ExpenseType, PaymentMode } from '../store';
import { todayISO, openUPI, EXPENSE_TYPE_ICONS, CATEGORY_COLORS } from '../utils';

const EXPENSE_TYPES: ExpenseType[] = [
  'Food', 'Travel', 'Health', 'Shopping', 'Education', 'Entertainment', 'Bills', 'Other',
];

const CATEGORIES: { label: ExpenseCategory; emoji: string; desc: string }[] = [
  { label: 'Needs', emoji: '🧾', desc: 'essentials' },
  { label: 'Wants', emoji: '🎮', desc: 'nice to have' },
  { label: 'Waste', emoji: '🗑️', desc: 'regret spend' },
];

export default function ExpenseScreen() {
  const nav = useNavigation();
  const addTransaction = useStore((s) => s.addTransaction);

  const [amount, setAmount] = useState('');
  const [date] = useState(todayISO());
  const [category, setCategory] = useState<ExpenseCategory>('Needs');
  const [expenseType, setExpenseType] = useState<ExpenseType>('Food');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('Online');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('wait bestie 😅', 'drop an amount first!');
      return;
    }
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLoading(true);

    const amtNum = parseFloat(amount);

    setTimeout(async () => {
      addTransaction({
        kind: 'expense',
        amount: amtNum,
        date,
        note,
        category,
        expenseType,
        paymentMode,
      });
      setLoading(false);

      if (paymentMode === 'Online') {
        Alert.alert(
          'expense logged ✅',
          `₹${amount} recorded. redirecting to UPI app...`,
          [
            {
              text: 'open UPI 🔄',
              onPress: async () => {
                await openUPI(amtNum, note || `${category} - ${expenseType}`);
                nav.goBack();
              },
            },
            {
              text: 'skip',
              style: 'cancel',
              onPress: () => nav.goBack(),
            },
          ]
        );
      } else {
        // Cash — save directly
        Alert.alert(
          'cash expense noted 💵',
          `₹${amount} deducted from your bag`,
          [{ text: 'got it ✓', onPress: () => nav.goBack() }]
        );
      }
    }, 600);
  };

  const catColor = CATEGORY_COLORS[category];

  return (
    <View style={styles.container}>
      <BackHeader title="add expense 📉" onBack={() => nav.goBack()} />
      <KeyboardAwareScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
        extraScrollHeight={20}
      >
        {/* Amount */}
        <View style={styles.amountArea}>
          <Text style={styles.amountHint}>how much did you spend? 💸</Text>
          <View
            style={[
              styles.amountDisplay,
              { borderColor: catColor + '55' },
            ]}
          >
            <Text style={styles.prefix}>₹</Text>
            <Text style={[styles.amountNum, { color: Colors.red }]}>
              {amount || '0'}
            </Text>
          </View>
        </View>

        {/* NumPad */}
        <NumPad value={amount} onChange={setAmount} />

        {/* Category */}
        <View style={styles.fieldWrap}>
          <SectionLabel>category</SectionLabel>
          <View style={styles.catRow}>
            {CATEGORIES.map((c) => (
              <TouchableOpacity
                key={c.label}
                style={[
                  styles.catCard,
                  category === c.label && {
                    borderColor: CATEGORY_COLORS[c.label],
                    backgroundColor: CATEGORY_COLORS[c.label] + '15',
                  },
                ]}
                onPress={() => setCategory(c.label)}
                activeOpacity={0.75}
              >
                <Text style={styles.catEmoji}>{c.emoji}</Text>
                <Text
                  style={[
                    styles.catLabel,
                    category === c.label && {
                      color: CATEGORY_COLORS[c.label],
                    },
                  ]}
                >
                  {c.label}
                </Text>
                <Text style={styles.catDesc}>{c.desc}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Expense Type */}
        <View style={styles.fieldWrap}>
          <SectionLabel>type</SectionLabel>
          <View style={styles.pillWrap}>
            {EXPENSE_TYPES.map((t) => (
              <Pill
                key={t}
                label={t}
                emoji={EXPENSE_TYPE_ICONS[t]}
                active={expenseType === t}
                activeColor={catColor}
                onPress={() => setExpenseType(t)}
              />
            ))}
          </View>
        </View>

        {/* Payment Mode */}
        <View style={styles.fieldWrap}>
          <SectionLabel>how you paid</SectionLabel>
          <View style={styles.modeRow}>
            {[
              { mode: 'Online' as PaymentMode, icon: '📲', label: 'Online / UPI' },
              { mode: 'Cash' as PaymentMode, icon: '💵', label: 'Cash' },
            ].map((m) => (
              <TouchableOpacity
                key={m.mode}
                style={[
                  styles.modeCard,
                  paymentMode === m.mode && styles.modeCardActive,
                ]}
                onPress={() => setPaymentMode(m.mode)}
                activeOpacity={0.75}
              >
                <Text style={styles.modeIcon}>{m.icon}</Text>
                <Text
                  style={[
                    styles.modeLabel,
                    paymentMode === m.mode && { color: Colors.accent },
                  ]}
                >
                  {m.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* UPI hint */}
          {paymentMode === 'Online' && (
            <View style={styles.upiHint}>
              <Text style={styles.upiHintText}>
                🔁 will open your UPI app after saving
              </Text>
            </View>
          )}
          {paymentMode === 'Cash' && (
            <View style={[styles.upiHint, styles.cashHint]}>
              <Text style={[styles.upiHintText, { color: Colors.green }]}>
                💵 saves directly — no redirect needed
              </Text>
            </View>
          )}
        </View>

        {/* Note */}
        <View style={styles.fieldWrap}>
          <SectionLabel>note (optional)</SectionLabel>
          <View style={styles.noteInput}>
            <Text style={styles.notePlaceholder}>
              {note || 'e.g. zomato haul hits different 😤'}
            </Text>
          </View>
        </View>

        {/* CTA */}
        <View style={{ marginTop: 12 }}>
          <GradientButton
            label={
              loading
                ? 'logging...'
                : paymentMode === 'Online'
                ? 'save & open UPI 🔄'
                : 'record cash expense 💵'
            }
            onPress={handleSave}
            loading={loading}
          />
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  body: { paddingHorizontal: Spacing.lg, paddingBottom: 40, gap: 4 },
  amountArea: {
    paddingTop: 16,
    paddingBottom: 8,
    alignItems: 'center',
    gap: 6,
  },
  amountHint: { fontSize: 13, color: Colors.muted, ...Fonts.medium },
  amountDisplay: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 16,
    width: '100%',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  prefix: {
    fontSize: 26,
    color: Colors.muted,
    ...Fonts.bold,
    marginBottom: 4,
  },
  amountNum: {
    fontSize: 48,
    ...Fonts.extrabold,
    letterSpacing: -1.5,
    marginLeft: 4,
  },
  fieldWrap: { marginTop: 16 },
  catRow: { flexDirection: 'row', gap: 8 },
  catCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },
  catEmoji: { fontSize: 20 },
  catLabel: {
    fontSize: 13,
    ...Fonts.bold,
    color: Colors.muted,
  },
  catDesc: {
    fontSize: 9,
    color: Colors.muted,
    ...Fonts.medium,
    opacity: 0.7,
  },
  pillWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  modeRow: { flexDirection: 'row', gap: 10 },
  modeCard: {
    flex: 1,
    backgroundColor: Colors.surface2,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  modeCardActive: {
    borderColor: Colors.accent,
    backgroundColor: 'rgba(167,139,250,0.1)',
  },
  modeIcon: { fontSize: 24 },
  modeLabel: { fontSize: 12, ...Fonts.semibold, color: Colors.muted },
  upiHint: {
    marginTop: 8,
    backgroundColor: 'rgba(167,139,250,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.25)',
    borderRadius: Radius.md,
    padding: 10,
  },
  cashHint: {
    backgroundColor: 'rgba(52,211,153,0.07)',
    borderColor: 'rgba(52,211,153,0.2)',
  },
  upiHintText: { fontSize: 12, color: Colors.accent, ...Fonts.medium },
  noteInput: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: 14,
    minHeight: 56,
  },
  notePlaceholder: { fontSize: 14, color: Colors.muted },
});
