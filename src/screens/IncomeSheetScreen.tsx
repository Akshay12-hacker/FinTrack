// src/screens/IncomeSheetScreen.tsx
import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Colors, Fonts, Radius, Spacing } from '../theme';
import { BackHeader, Card, SectionLabel } from '../components';
import { useStore } from '../store';
import { formatINRFull, formatINR, INCOME_TYPE_ICONS } from '../utils';
import { format } from 'date-fns';

export default function IncomeSheetScreen() {
  const nav = useNavigation();
  const transactions = useStore((s) => s.transactions);

  const incomeTransactions = useMemo(
    () => transactions.filter((t) => t.kind === 'income'),
    [transactions]
  );

  const totalIncome = useMemo(
    () => incomeTransactions.reduce((s, t) => s + t.amount, 0),
    [incomeTransactions]
  );

  // Group by type
  const byType = useMemo(() => {
    const map: Record<string, number> = {};
    incomeTransactions.forEach((t) => {
      const key = t.incomeType ?? 'Other';
      map[key] = (map[key] ?? 0) + t.amount;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [incomeTransactions]);

  // Group by month
  const byMonth = useMemo(() => {
    const map: Record<string, number> = {};
    incomeTransactions.forEach((t) => {
      const key = format(new Date(t.date), 'MMM yyyy');
      map[key] = (map[key] ?? 0) + t.amount;
    });
    return Object.entries(map);
  }, [incomeTransactions]);

  const onlineTotal = incomeTransactions
    .filter((t) => t.paymentMode === 'Online')
    .reduce((s, t) => s + t.amount, 0);
  const cashTotal = incomeTransactions
    .filter((t) => t.paymentMode === 'Cash')
    .reduce((s, t) => s + t.amount, 0);

  return (
    <View style={styles.container}>
      <BackHeader title="income sheet 📥" onBack={() => nav.goBack()} />
      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.heroLabel}>total income earned</Text>
          <Text style={styles.heroVal}>{formatINRFull(totalIncome)}</Text>
          <Text style={styles.heroSub}>
            {incomeTransactions.length} transactions recorded
          </Text>
        </View>

        {/* Online vs Cash */}
        <View style={{ marginTop: Spacing.lg }}>
          <SectionLabel>by payment mode</SectionLabel>
          <View style={styles.modeRow}>
            {[
              { label: '🌐 Online / UPI', val: onlineTotal, color: Colors.accent },
              { label: '💵 Cash', val: cashTotal, color: Colors.amber },
            ].map((m) => (
              <Card key={m.label} style={styles.modeCard}>
                <Text style={styles.modeLbl}>{m.label}</Text>
                <Text style={[styles.modeVal, { color: m.color }]}>
                  {formatINR(m.val)}
                </Text>
              </Card>
            ))}
          </View>
        </View>

        {/* By Type */}
        <View style={{ marginTop: Spacing.lg }}>
          <SectionLabel>by income type</SectionLabel>
          <Card style={{ gap: 12 }}>
            {byType.length === 0 ? (
              <Text style={{ color: Colors.muted, fontSize: 13 }}>
                no income yet bestie 🌱
              </Text>
            ) : (
              byType.map(([type, amt]) => {
                const pct = totalIncome > 0 ? (amt / totalIncome) * 100 : 0;
                return (
                  <View key={type}>
                    <View style={styles.typeRow}>
                      <Text style={styles.typeIcon}>
                        {INCOME_TYPE_ICONS[type] ?? '💰'}
                      </Text>
                      <Text style={styles.typeLabel}>{type}</Text>
                      <Text style={styles.typePct}>{pct.toFixed(0)}%</Text>
                      <Text style={styles.typeAmt}>{formatINR(amt)}</Text>
                    </View>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          { width: `${pct}%`, backgroundColor: Colors.green },
                        ]}
                      />
                    </View>
                  </View>
                );
              })
            )}
          </Card>
        </View>

        {/* Monthly */}
        {byMonth.length > 0 && (
          <View style={{ marginTop: Spacing.lg }}>
            <SectionLabel>monthly breakdown</SectionLabel>
            <Card style={{ gap: 10 }}>
              {byMonth.map(([month, amt]) => (
                <View key={month} style={styles.monthRow}>
                  <Text style={styles.monthLabel}>{month}</Text>
                  <Text style={styles.monthVal}>{formatINRFull(amt)}</Text>
                </View>
              ))}
            </Card>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  body: { padding: Spacing.lg, paddingBottom: 40 },
  hero: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.green + '33',
    padding: Spacing.xl,
    alignItems: 'center',
    gap: 4,
  },
  heroLabel: { fontSize: 12, color: Colors.muted, textTransform: 'uppercase', letterSpacing: 0.8, ...Fonts.medium },
  heroVal: { fontSize: 36, ...Fonts.extrabold, color: Colors.green, marginTop: 4 },
  heroSub: { fontSize: 12, color: Colors.muted },
  modeRow: { flexDirection: 'row', gap: 10 },
  modeCard: { flex: 1, alignItems: 'center', gap: 6 },
  modeLbl: { fontSize: 12, color: Colors.muted, ...Fonts.medium },
  modeVal: { fontSize: 18, ...Fonts.extrabold },
  typeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  typeIcon: { fontSize: 18 },
  typeLabel: { flex: 1, fontSize: 13, color: Colors.text, ...Fonts.medium },
  typePct: { fontSize: 11, color: Colors.muted },
  typeAmt: { fontSize: 14, ...Fonts.bold, color: Colors.green },
  barTrack: {
    height: 5,
    backgroundColor: Colors.surface2,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: 3 },
  monthRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  monthLabel: { fontSize: 14, color: Colors.text, ...Fonts.medium },
  monthVal: { fontSize: 15, ...Fonts.bold, color: Colors.green },
});
