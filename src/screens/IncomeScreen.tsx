// src/screens/IncomeScreen.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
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
import { useStore, IncomeType } from '../store';
import { todayISO, formatDate, INCOME_TYPE_ICONS } from '../utils';

const INCOME_TYPES: IncomeType[] = [
  'Salary', 'Freelance', 'Business', 'Gift', 'Investment', 'Other',
];

export default function IncomeScreen() {
  const nav = useNavigation();
  const addTransaction = useStore((s) => s.addTransaction);

  const [amount, setAmount] = useState('');
  const [date] = useState(todayISO());
  const [incomeType, setIncomeType] = useState<IncomeType>('Salary');
  const [mode, setMode] = useState<'Online' | 'Cash'>('Online');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('bestie wait 😅', 'please enter an amount first!');
      return;
    }
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setLoading(true);
    setTimeout(() => {
      addTransaction({
        kind: 'income',
        amount: parseFloat(amount),
        date,
        note,
        incomeType,
        paymentMode: mode,
      });
      setLoading(false);
      Alert.alert(
        'income logged fr ✅',
        `₹${amount} added as ${incomeType}`,
        [{ text: 'slay 🎉', onPress: () => nav.goBack() }]
      );
    }, 600);
  };

  return (
    <View style={styles.container}>
      <BackHeader
        title="add income 📈"
        onBack={() => nav.goBack()}
      />
      <KeyboardAwareScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
        extraScrollHeight={20}
      >
        {/* Amount */}
        <View style={styles.amountArea}>
          <Text style={styles.amountHint}>how much did you earn? 💰</Text>
          <View style={styles.amountDisplay}>
            <Text style={styles.prefix}>₹</Text>
            <Text style={styles.amountNum}>{amount || '0'}</Text>
          </View>
        </View>

        {/* NumPad */}
        <NumPad value={amount} onChange={setAmount} />

        {/* Date */}
        <View style={styles.fieldWrap}>
          <SectionLabel>date</SectionLabel>
          <Card style={styles.dateCard}>
            <Text style={{ fontSize: 16 }}>📅</Text>
            <Text style={styles.dateText}>{formatDate(date)}</Text>
            <View style={styles.autoBadge}>
              <Text style={styles.autoBadgeText}>auto ✓</Text>
            </View>
          </Card>
        </View>

        {/* Income Type */}
        <View style={styles.fieldWrap}>
          <SectionLabel>type of income</SectionLabel>
          <View style={styles.pillWrap}>
            {INCOME_TYPES.map((t) => (
              <Pill
                key={t}
                label={t}
                emoji={INCOME_TYPE_ICONS[t]}
                active={incomeType === t}
                onPress={() => setIncomeType(t)}
              />
            ))}
          </View>
        </View>

        {/* Mode */}
        <View style={styles.fieldWrap}>
          <SectionLabel>payment mode</SectionLabel>
          <View style={styles.modeRow}>
            {(['Online', 'Cash'] as const).map((m) => (
              <TouchableOpacity
                key={m}
                style={[
                  styles.modeCard,
                  mode === m && styles.modeCardActive,
                ]}
                onPress={() => setMode(m)}
                activeOpacity={0.75}
              >
                <Text style={styles.modeIcon}>{m === 'Online' ? '🌐' : '💵'}</Text>
                <Text
                  style={[
                    styles.modeLabel,
                    mode === m && { color: Colors.accent },
                  ]}
                >
                  {m === 'Online' ? 'Online / UPI' : 'Cash'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Note */}
        <View style={styles.fieldWrap}>
          <SectionLabel>note (optional)</SectionLabel>
          <TouchableOpacity
            style={styles.noteInput}
            activeOpacity={0.8}
            onPress={() => {
              // In production use a Modal with TextInput
            }}
          >
            <Text style={note ? styles.noteText : styles.notePlaceholder}>
              {note || 'e.g. April salary drop 🎉'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ paddingHorizontal: 0, marginTop: 8 }}>
          <GradientButton
            label={loading ? '...' : 'save income ✓'}
            onPress={handleSave}
            loading={loading}
          />
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  body: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 40,
    gap: 4,
  },
  amountArea: {
    paddingTop: 16,
    paddingBottom: 8,
    alignItems: 'center',
    gap: 6,
  },
  amountHint: {
    fontSize: 13,
    color: Colors.muted,
    ...Fonts.medium,
  },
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
    color: Colors.text,
    letterSpacing: -1.5,
    marginLeft: 4,
  },
  fieldWrap: {
    marginTop: 16,
  },
  dateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 14,
  },
  dateText: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
    ...Fonts.medium,
  },
  autoBadge: {
    backgroundColor: 'rgba(52,211,153,0.15)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: 'rgba(52,211,153,0.3)',
  },
  autoBadgeText: {
    fontSize: 10,
    color: Colors.green,
    ...Fonts.bold,
  },
  pillWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  modeRow: {
    flexDirection: 'row',
    gap: 10,
  },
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
  modeLabel: {
    fontSize: 12,
    ...Fonts.semibold,
    color: Colors.muted,
  },
  noteInput: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: 14,
    minHeight: 64,
  },
  noteText: {
    fontSize: 14,
    color: Colors.text,
  },
  notePlaceholder: {
    fontSize: 14,
    color: Colors.muted,
  },
});
