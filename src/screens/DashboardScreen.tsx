// src/screens/DashboardScreen.tsx
import React, { useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, G, Text as SvgText } from 'react-native-svg';
import { useNavigation } from '@react-navigation/native';
import { Colors, Fonts, Radius, Spacing } from '../theme';
import { Card, SectionLabel, TagBadge } from '../components';
import { useStore } from '../store';
import { formatINR, formatINRFull } from '../utils';

const { width } = Dimensions.get('window');

// ─── Mini Pie Chart ────────────────────────────────────────────────────────────
interface PieSlice { color: string; value: number }
function MiniPie({ slices, size = 100 }: { slices: PieSlice[]; size?: number }) {
  const total = slices.reduce((s, p) => s + p.value, 0);
  if (total === 0) return null;
  const r = size * 0.38;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  let cumulative = 0;

  const sections = slices.map((slice) => {
    const pct = slice.value / total;
    const dash = pct * circ;
    const offset = -cumulative * circ;
    cumulative += pct;
    return { ...slice, dash, offset };
  });

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Track */}
      <Circle cx={cx} cy={cy} r={r} fill="none" stroke={Colors.border} strokeWidth={14} />
      {sections.map((s, i) => (
        <Circle
          key={i}
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={s.color}
          strokeWidth={14}
          strokeDasharray={`${s.dash} ${circ - s.dash}`}
          strokeDashoffset={s.offset}
          rotation={-90}
          origin={`${cx}, ${cy}`}
        />
      ))}
      {/* Center hole */}
      <Circle cx={cx} cy={cy} r={r * 0.52} fill={Colors.bg} />
      <SvgText
        x={cx}
        y={cy + 5}
        textAnchor="middle"
        fill={Colors.text}
        fontSize={10}
        fontWeight="700"
      >
        {formatINR(total)}
      </SvgText>
    </Svg>
  );
}

export default function DashboardScreen() {
  const nav = useNavigation<any>();
  const user = useStore((s) => s.user);
  const assets = useStore((s) => s.assets);
  const liabilities = useStore((s) => s.liabilities);
  const getTotalIncome = useStore((s) => s.getTotalIncome);
  const getTotalExpense = useStore((s) => s.getTotalExpense);
  const getBalance = useStore((s) => s.getBalance);
  const getTotalAssets = useStore((s) => s.getTotalAssets);
  const getTotalLiabilities = useStore((s) => s.getTotalLiabilities);
  const getNetWorth = useStore((s) => s.getNetWorth);

  const income = getTotalIncome();
  const expense = getTotalExpense();
  const balance = getBalance();
  const totalAssets = getTotalAssets();
  const totalLiabilities = getTotalLiabilities();
  const netWorth = getNetWorth();

  const pieSlices = useMemo(() => [
    { color: Colors.income, value: income, label: 'Income' },
    { color: Colors.expense, value: expense, label: 'Expenses' },
    { color: Colors.savings, value: Math.max(balance, 0), label: 'Balance' },
    { color: Colors.accent, value: totalAssets, label: 'Assets' },
  ].filter(s => s.value > 0), [income, expense, balance, totalAssets]);

  const greet = () => {
    const h = new Date().getHours();
    if (h < 12) return 'gm bestie 👋';
    if (h < 17) return 'hey king/queen 👑';
    return 'evening slay ✨';
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 32 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greet}>{greet()}</Text>
          <Text style={styles.name}>{user?.name ?? 'Your'}'s Bag 💼</Text>
        </View>
        <TouchableOpacity style={styles.avatar}>
          <Text style={styles.avatarText}>
            {(user?.name ?? 'U').charAt(0).toUpperCase()}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Balance Card */}
      <LinearGradient
        colors={['#1a1030', '#120a1e', '#0f1230']}
        style={styles.balCard}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.balGlow} />
        <Text style={styles.balLabel}>total balance</Text>
        <Text style={styles.balAmount}>{formatINRFull(balance)}</Text>
        <View style={styles.balChips}>
          {[
            { label: 'income', val: formatINR(income), color: Colors.green },
            { label: 'expenses', val: formatINR(expense), color: Colors.red },
            { label: 'net worth', val: formatINR(netWorth), color: Colors.accent },
          ].map((chip) => (
            <View key={chip.label} style={styles.balChip}>
              <Text style={styles.chipLabel}>{chip.label}</Text>
              <Text style={[styles.chipVal, { color: chip.color }]}>
                {chip.val}
              </Text>
            </View>
          ))}
        </View>
      </LinearGradient>

      {/* Income / Expense Sheet Buttons */}
      <View style={styles.sheetRow}>
        {[
          { label: 'Income Sheet', icon: '📥', color: Colors.green, screen: 'IncomeSheet' },
          { label: 'Balance Sheet', icon: '📊', color: Colors.accent, screen: 'BalanceSheet' },
        ].map((s) => (
          <TouchableOpacity
            key={s.label}
            style={styles.sheetBtn}
            activeOpacity={0.75}
            onPress={() => nav.navigate(s.screen)}
          >
            <Text style={styles.sheetIcon}>{s.icon}</Text>
            <Text style={[styles.sheetBtnText, { color: s.color }]}>{s.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Pie Chart Section */}
      <View style={styles.sectionPad}>
        <SectionLabel>where your 💸 goes</SectionLabel>
        <Card>
          <View style={styles.chartRow}>
            <MiniPie slices={pieSlices} size={110} />
            <View style={styles.legend}>
              {pieSlices.map((s) => (
                <View key={s.label} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: s.color }]} />
                  <Text style={styles.legendLabel}>{s.label}</Text>
                  <Text style={styles.legendVal}>{formatINR(s.value)}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Category breakdown */}
          {income > 0 || expense > 0 ? (
            <View style={{ marginTop: 16, gap: 8 }}>
              {[
                { label: 'Income', val: income, total: income + expense, color: Colors.green },
                { label: 'Expense', val: expense, total: income + expense, color: Colors.red },
              ].map((row) => (
                <View key={row.label}>
                  <View style={styles.barRow}>
                    <Text style={styles.barLabel}>{row.label}</Text>
                    <Text style={[styles.barVal, { color: row.color }]}>
                      {formatINRFull(row.val)}
                    </Text>
                  </View>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        {
                          backgroundColor: row.color,
                          width: `${Math.min((row.val / Math.max(row.total, 1)) * 100, 100)}%`,
                        },
                      ]}
                    />
                  </View>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.emptyChart}>
              no transactions yet bestie — add some! 🌱
            </Text>
          )}
        </Card>
      </View>

      {/* Assets & Liabilities */}
      <View style={styles.sectionPad}>
        <SectionLabel>assets & liabilities</SectionLabel>
        <View style={styles.assetRow}>
          {/* Assets */}
          <TouchableOpacity
            style={[styles.assetCard, styles.assetCardGreen]}
            onPress={() => nav.navigate('Assets')}
            activeOpacity={0.8}
          >
            <View style={styles.assetHead}>
              <Text style={styles.assetHeadLabel}>🏦 assets</Text>
              <Text style={styles.assetArrow}>→</Text>
            </View>
            <Text style={[styles.assetTotal, { color: Colors.green }]}>
              {formatINRFull(totalAssets)}
            </Text>
            {assets.slice(0, 3).map((a) => (
              <View key={a.id} style={styles.assetLine}>
                <Text style={styles.assetLineLabel} numberOfLines={1}>
                  {a.label}
                </Text>
                <Text style={styles.assetLineVal}>{formatINR(a.amount)}</Text>
              </View>
            ))}
            {assets.length > 3 && (
              <Text style={[styles.assetLineLabel, { color: Colors.accent, marginTop: 4 }]}>
                +{assets.length - 3} more
              </Text>
            )}
          </TouchableOpacity>

          {/* Liabilities */}
          <TouchableOpacity
            style={[styles.assetCard, styles.assetCardRed]}
            onPress={() => nav.navigate('Liabilities')}
            activeOpacity={0.8}
          >
            <View style={styles.assetHead}>
              <Text style={styles.assetHeadLabel}>💳 liabilities</Text>
              <Text style={styles.assetArrow}>→</Text>
            </View>
            <Text style={[styles.assetTotal, { color: Colors.red }]}>
              {formatINRFull(totalLiabilities)}
            </Text>
            {liabilities.slice(0, 3).map((l) => (
              <View key={l.id} style={styles.assetLine}>
                <Text style={styles.assetLineLabel} numberOfLines={1}>
                  {l.label}
                </Text>
                <Text style={styles.assetLineVal}>{formatINR(l.amount)}</Text>
              </View>
            ))}
            {liabilities.length > 3 && (
              <Text style={[styles.assetLineLabel, { color: Colors.accent, marginTop: 4 }]}>
                +{liabilities.length - 3} more
              </Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Net Worth chip */}
        <Card style={[styles.netWorthCard, { marginTop: 10 }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={styles.nwLabel}>💎 net worth</Text>
              <Text style={styles.nwSub}>assets − liabilities</Text>
            </View>
            <Text
              style={[
                styles.nwVal,
                { color: netWorth >= 0 ? Colors.green : Colors.red },
              ]}
            >
              {formatINRFull(netWorth)}
            </Text>
          </View>
        </Card>
      </View>

      {/* Quick Actions */}
      <View style={styles.sectionPad}>
        <SectionLabel>quick actions</SectionLabel>
        <View style={styles.quickRow}>
          {[
            { icon: '📈', label: 'Add Income', screen: 'Income', color: Colors.green },
            { icon: '📉', label: 'Add Expense', screen: 'Expense', color: Colors.red },
            { icon: '🗂️', label: 'History', screen: 'History', color: Colors.amber },
            { icon: '📊', label: 'Reports', screen: 'History', color: Colors.accent },
          ].map((a) => (
            <TouchableOpacity
              key={a.label}
              style={styles.quickBtn}
              activeOpacity={0.7}
              onPress={() => nav.navigate(a.screen)}
            >
              <View style={[styles.quickIcon, { backgroundColor: a.color + '18' }]}>
                <Text style={styles.quickIconText}>{a.icon}</Text>
              </View>
              <Text style={styles.quickLabel}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: 60,
    paddingBottom: 12,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  greet: {
    fontSize: 13,
    color: Colors.muted,
    ...Fonts.medium,
  },
  name: {
    fontSize: 20,
    ...Fonts.bold,
    color: Colors.text,
    marginTop: 2,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
    ...Fonts.bold,
  },
  balCard: {
    margin: Spacing.lg,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: 'rgba(167,139,250,0.2)',
    overflow: 'hidden',
  },
  balGlow: {
    position: 'absolute',
    top: -40,
    right: -40,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(167,139,250,0.08)',
  },
  balLabel: {
    fontSize: 11,
    color: '#9999bb',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    ...Fonts.semibold,
  },
  balAmount: {
    fontSize: 36,
    ...Fonts.extrabold,
    color: Colors.text,
    letterSpacing: -1,
    marginVertical: 6,
  },
  balChips: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  balChip: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: Radius.md,
    padding: 10,
  },
  chipLabel: {
    fontSize: 10,
    color: '#666',
    ...Fonts.medium,
  },
  chipVal: {
    fontSize: 14,
    ...Fonts.bold,
    marginTop: 3,
  },
  sheetRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: Spacing.lg,
    marginBottom: 4,
  },
  sheetBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: 12,
  },
  sheetIcon: { fontSize: 16 },
  sheetBtnText: { fontSize: 13, ...Fonts.semibold },
  sectionPad: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  legend: {
    flex: 1,
    gap: 10,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendLabel: {
    flex: 1,
    fontSize: 12,
    color: Colors.muted,
    ...Fonts.medium,
  },
  legendVal: {
    fontSize: 12,
    ...Fonts.bold,
    color: Colors.text,
  },
  barRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  barLabel: {
    fontSize: 12,
    color: Colors.muted,
    ...Fonts.medium,
  },
  barVal: {
    fontSize: 12,
    ...Fonts.semibold,
  },
  barTrack: {
    height: 6,
    backgroundColor: Colors.surface2,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  emptyChart: {
    fontSize: 13,
    color: Colors.muted,
    textAlign: 'center',
    marginTop: 16,
  },
  assetRow: {
    flexDirection: 'row',
    gap: 10,
  },
  assetCard: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: 14,
    borderWidth: 1,
    gap: 4,
  },
  assetCardGreen: { borderColor: Colors.green + '33' },
  assetCardRed: { borderColor: Colors.red + '33' },
  assetHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  assetHeadLabel: {
    fontSize: 10,
    color: Colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    ...Fonts.semibold,
  },
  assetArrow: { fontSize: 12, color: Colors.muted },
  assetTotal: {
    fontSize: 20,
    ...Fonts.extrabold,
    marginBottom: 8,
  },
  assetLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  assetLineLabel: {
    fontSize: 11,
    color: Colors.muted,
    flex: 1,
  },
  assetLineVal: {
    fontSize: 11,
    color: Colors.text,
    ...Fonts.medium,
  },
  netWorthCard: {},
  nwLabel: {
    fontSize: 14,
    ...Fonts.bold,
    color: Colors.text,
  },
  nwSub: {
    fontSize: 11,
    color: Colors.muted,
    marginTop: 2,
  },
  nwVal: {
    fontSize: 22,
    ...Fonts.extrabold,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quickBtn: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  quickIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickIconText: { fontSize: 22 },
  quickLabel: {
    fontSize: 10,
    color: Colors.muted,
    ...Fonts.medium,
    textAlign: 'center',
  },
});
