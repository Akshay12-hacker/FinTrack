// src/screens/BalanceSheetScreen.tsx
import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Colors, Fonts, Radius, Spacing } from '../theme';
import { BackHeader, Card, SectionLabel } from '../components';
import { useStore } from '../store';
import { formatINRFull, formatINR, CATEGORY_COLORS } from '../utils';

export default function BalanceSheetScreen() {
  const nav = useNavigation();
  const getTotalIncome = useStore((s) => s.getTotalIncome);
  const getTotalExpense = useStore((s) => s.getTotalExpense);
  const getBalance = useStore((s) => s.getBalance);
  const getTotalAssets = useStore((s) => s.getTotalAssets);
  const getTotalLiabilities = useStore((s) => s.getTotalLiabilities);
  const getNetWorth = useStore((s) => s.getNetWorth);
  const transactions = useStore((s) => s.transactions);
  const assets = useStore((s) => s.assets);
  const liabilities = useStore((s) => s.liabilities);

  const income = getTotalIncome();
  const expense = getTotalExpense();
  const balance = getBalance();
  const totalAssets = getTotalAssets();
  const totalLiabilities = getTotalLiabilities();
  const netWorth = getNetWorth();

  const byCategory = useMemo(() => {
    const map: Record<string, number> = { Needs: 0, Wants: 0, Waste: 0 };
    transactions
      .filter((t) => t.kind === 'expense' && t.category)
      .forEach((t) => {
        map[t.category!] = (map[t.category!] ?? 0) + t.amount;
      });
    return map;
  }, [transactions]);

  const savingsRate =
    income > 0 ? Math.max(((income - expense) / income) * 100, 0) : 0;

  const rows = [
    { label: 'Total Income', val: income, color: Colors.green, sign: '+' },
    { label: 'Total Expenses', val: expense, color: Colors.red, sign: '-' },
    { label: 'Net Cash Flow', val: balance, color: balance >= 0 ? Colors.green : Colors.red, sign: '' },
  ];

  return (
    <View style={styles.container}>
      <BackHeader title="balance sheet 📊" onBack={() => nav.goBack()} />
      <ScrollView
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        {/* Summary Table */}
        <SectionLabel>cash flow summary</SectionLabel>
        <Card style={{ gap: 12 }}>
          {rows.map((r) => (
            <View key={r.label} style={styles.tableRow}>
              <Text style={styles.tableLabel}>{r.label}</Text>
              <Text style={[styles.tableVal, { color: r.color }]}>
                {r.sign}{formatINRFull(r.val)}
              </Text>
            </View>
          ))}
          <View style={[styles.tableRow, styles.tableTotal]}>
            <Text style={styles.tableTotalLabel}>Savings Rate</Text>
            <Text style={[styles.tableTotalVal, { color: Colors.accent }]}>
              {savingsRate.toFixed(1)}%
            </Text>
          </View>
        </Card>

        {/* Expense breakdown */}
        <View style={{ marginTop: Spacing.lg }}>
          <SectionLabel>expense breakdown</SectionLabel>
          <Card style={{ gap: 12 }}>
            {Object.entries(byCategory).map(([cat, amt]) => {
              const pct = expense > 0 ? (amt / expense) * 100 : 0;
              const color = CATEGORY_COLORS[cat];
              return (
                <View key={cat}>
                  <View style={styles.catRow}>
                    <Text style={styles.catLabel}>{cat}</Text>
                    <Text style={styles.catPct}>{pct.toFixed(0)}%</Text>
                    <Text style={[styles.catAmt, { color }]}>{formatINR(amt)}</Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
                  </View>
                </View>
              );
            })}
            {expense === 0 && (
              <Text style={{ color: Colors.muted, fontSize: 13 }}>no expenses yet ✨</Text>
            )}
          </Card>
        </View>

        {/* Assets vs Liabilities */}
        <View style={{ marginTop: Spacing.lg }}>
          <SectionLabel>balance sheet</SectionLabel>
          <Card style={{ gap: 0 }}>
            <View style={styles.bsSection}>
              <Text style={styles.bsHead}>ASSETS</Text>
              {assets.map((a) => (
                <View key={a.id} style={styles.bsRow}>
                  <Text style={styles.bsLabel}>{a.label}</Text>
                  <Text style={[styles.bsVal, { color: Colors.green }]}>
                    {formatINRFull(a.amount)}
                  </Text>
                </View>
              ))}
              <View style={[styles.bsRow, styles.bsSubTotal]}>
                <Text style={styles.bsSubTotalLabel}>Total Assets</Text>
                <Text style={[styles.bsSubTotalVal, { color: Colors.green }]}>
                  {formatINRFull(totalAssets)}
                </Text>
              </View>
            </View>
            <View style={[styles.bsSection, { borderTopWidth: 1, borderTopColor: Colors.border }]}>
              <Text style={[styles.bsHead, { color: Colors.red }]}>LIABILITIES</Text>
              {liabilities.map((l) => (
                <View key={l.id} style={styles.bsRow}>
                  <Text style={styles.bsLabel}>{l.label}</Text>
                  <Text style={[styles.bsVal, { color: Colors.red }]}>
                    -{formatINRFull(l.amount)}
                  </Text>
                </View>
              ))}
              <View style={[styles.bsRow, styles.bsSubTotal]}>
                <Text style={styles.bsSubTotalLabel}>Total Liabilities</Text>
                <Text style={[styles.bsSubTotalVal, { color: Colors.red }]}>
                  {formatINRFull(totalLiabilities)}
                </Text>
              </View>
            </View>
            <View style={[styles.bsRow, styles.bsNetWorth]}>
              <Text style={styles.bsNetWorthLabel}>💎 NET WORTH</Text>
              <Text
                style={[
                  styles.bsNetWorthVal,
                  { color: netWorth >= 0 ? Colors.green : Colors.red },
                ]}
              >
                {formatINRFull(netWorth)}
              </Text>
            </View>
          </Card>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  body: { padding: Spacing.lg, paddingBottom: 40, gap: 0 },
  tableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  tableLabel: { fontSize: 14, color: Colors.muted, ...Fonts.medium },
  tableVal: { fontSize: 15, ...Fonts.bold },
  tableTotal: { borderBottomWidth: 0, marginTop: 4 },
  tableTotalLabel: { fontSize: 14, ...Fonts.bold, color: Colors.text },
  tableTotalVal: { fontSize: 16, ...Fonts.extrabold },
  catRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  catLabel: { flex: 1, fontSize: 13, color: Colors.text, ...Fonts.medium },
  catPct: { fontSize: 11, color: Colors.muted, marginRight: 8 },
  catAmt: { fontSize: 14, ...Fonts.bold },
  barTrack: { height: 5, backgroundColor: Colors.surface2, borderRadius: 3, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3 },
  bsSection: { paddingVertical: 12, gap: 8 },
  bsHead: {
    fontSize: 10,
    ...Fonts.bold,
    color: Colors.green,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  bsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  bsLabel: { fontSize: 13, color: Colors.muted },
  bsVal: { fontSize: 13, ...Fonts.semibold },
  bsSubTotal: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    marginTop: 4,
    paddingTop: 8,
  },
  bsSubTotalLabel: { fontSize: 13, ...Fonts.bold, color: Colors.text },
  bsSubTotalVal: { fontSize: 14, ...Fonts.bold },
  bsNetWorth: {
    borderTopWidth: 2,
    borderTopColor: Colors.accent + '55',
    paddingVertical: 14,
    paddingHorizontal: 0,
  },
  bsNetWorthLabel: { fontSize: 14, ...Fonts.extrabold, color: Colors.text },
  bsNetWorthVal: { fontSize: 20, ...Fonts.extrabold },
});
