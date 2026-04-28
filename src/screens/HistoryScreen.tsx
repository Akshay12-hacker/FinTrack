// src/screens/HistoryScreen.tsx
import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { Colors, Fonts, Radius, Spacing } from '../theme';
import { BackHeader, TagBadge } from '../components';
import { useStore, Transaction } from '../store';
import {
  formatINRFull,
  formatDate,
  exportToXLSX,
  INCOME_TYPE_ICONS,
  EXPENSE_TYPE_ICONS,
  CATEGORY_COLORS,
} from '../utils';
import { format } from 'date-fns';

type FilterKind = 'all' | 'income' | 'expense';

function TransactionItem({
  tx,
  onDelete,
}: {
  tx: Transaction;
  onDelete: (id: string) => void;
}) {
  const isIncome = tx.kind === 'income';
  const icon = isIncome
    ? INCOME_TYPE_ICONS[tx.incomeType ?? 'Other']
    : EXPENSE_TYPE_ICONS[tx.expenseType ?? 'Other'];
  const catColor = tx.category ? CATEGORY_COLORS[tx.category] : Colors.accent;

  return (
    <TouchableOpacity
      style={styles.txItem}
      activeOpacity={0.75}
      onLongPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        Alert.alert(
          'delete this? 🗑️',
          `${isIncome ? 'income' : 'expense'} of ${formatINRFull(tx.amount)}`,
          [
            { text: 'nah keep it', style: 'cancel' },
            {
              text: 'yeet it 🗑️',
              style: 'destructive',
              onPress: () => onDelete(tx.id),
            },
          ]
        );
      }}
    >
      {/* Icon */}
      <View
        style={[
          styles.txIcon,
          {
            backgroundColor: isIncome
              ? Colors.green + '20'
              : Colors.red + '20',
          },
        ]}
      >
        <Text style={styles.txIconText}>{icon}</Text>
      </View>

      {/* Info */}
      <View style={styles.txInfo}>
        <Text style={styles.txTitle} numberOfLines={1}>
          {tx.note || (isIncome ? tx.incomeType : tx.expenseType) || 'Transaction'}
        </Text>
        <View style={styles.txMeta}>
          <Text style={styles.txDate}>{formatDate(tx.date)}</Text>
          {!isIncome && tx.category && (
            <TagBadge label={tx.category} color={catColor} />
          )}
          {tx.paymentMode && (
            <TagBadge
              label={tx.paymentMode === 'Online' ? '🌐 UPI' : '💵 Cash'}
              color={Colors.muted}
            />
          )}
        </View>
      </View>

      {/* Amount */}
      <Text
        style={[
          styles.txAmt,
          { color: isIncome ? Colors.green : Colors.red },
        ]}
      >
        {isIncome ? '+' : '-'}
        {formatINRFull(tx.amount)}
      </Text>
    </TouchableOpacity>
  );
}

export default function HistoryScreen() {
  const nav = useNavigation();
  const transactions = useStore((s) => s.transactions);
  const deleteTransaction = useStore((s) => s.deleteTransaction);

  const [filter, setFilter] = useState<FilterKind>('all');
  const [downloading, setDownloading] = useState(false);

  const filtered = useMemo(() => {
    if (filter === 'all') return transactions;
    return transactions.filter((t) => t.kind === filter);
  }, [transactions, filter]);

  const handleDownload = async () => {
    if (transactions.length === 0) {
      Alert.alert('no data bestie 📊', 'add some transactions first!');
      return;
    }
    setDownloading(true);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    try {
      const monthLabel = format(new Date(), 'MMM_yyyy');
      await exportToXLSX(transactions, monthLabel);
    } catch (e) {
      Alert.alert('oof 😅', 'something went wrong with the export');
      console.error(e);
    } finally {
      setDownloading(false);
    }
  };

  // Group by month
  const grouped = useMemo(() => {
    const groups: { [key: string]: Transaction[] } = {};
    filtered.forEach((tx) => {
      const key = format(new Date(tx.date), 'MMMM yyyy');
      if (!groups[key]) groups[key] = [];
      groups[key].push(tx);
    });
    return Object.entries(groups);
  }, [filtered]);

  const totalIncome = filtered
    .filter((t) => t.kind === 'income')
    .reduce((s, t) => s + t.amount, 0);
  const totalExpense = filtered
    .filter((t) => t.kind === 'expense')
    .reduce((s, t) => s + t.amount, 0);

  return (
    <View style={styles.container}>
      <BackHeader
        title="history 🗂️"
        onBack={() => nav.goBack()}
        right={
          <TouchableOpacity
            style={styles.dlBtn}
            onPress={handleDownload}
            activeOpacity={0.7}
          >
            <Text style={styles.dlBtnText}>{downloading ? '⏳' : '📊'}</Text>
          </TouchableOpacity>
        }
      />

      {/* Summary row */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryChip}>
          <Text style={styles.summaryLabel}>income</Text>
          <Text style={[styles.summaryVal, { color: Colors.green }]}>
            +{formatINRFull(totalIncome)}
          </Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryChip}>
          <Text style={styles.summaryLabel}>expense</Text>
          <Text style={[styles.summaryVal, { color: Colors.red }]}>
            -{formatINRFull(totalExpense)}
          </Text>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryChip}>
          <Text style={styles.summaryLabel}>balance</Text>
          <Text
            style={[
              styles.summaryVal,
              {
                color:
                  totalIncome - totalExpense >= 0 ? Colors.green : Colors.red,
              },
            ]}
          >
            {formatINRFull(totalIncome - totalExpense)}
          </Text>
        </View>
      </View>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {(['all', 'income', 'expense'] as FilterKind[]).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterTab, filter === f && styles.filterTabActive]}
            onPress={() => setFilter(f)}
          >
            <Text
              style={[
                styles.filterText,
                filter === f && styles.filterTextActive,
              ]}
            >
              {f === 'all' ? '✨ all' : f === 'income' ? '📈 income' : '📉 expense'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Download banner */}
      <TouchableOpacity
        style={styles.downloadBanner}
        onPress={handleDownload}
        activeOpacity={0.75}
      >
        <View>
          <Text style={styles.downloadTitle}>
            {downloading ? 'exporting...' : 'download xlsx report 📊'}
          </Text>
          <Text style={styles.downloadSub}>
            all {filtered.length} transactions · {format(new Date(), 'MMM yyyy')}
          </Text>
        </View>
        <View style={styles.xlsxBadge}>
          <Text style={styles.xlsxBadgeText}>XLSX</Text>
        </View>
      </TouchableOpacity>

      {/* List */}
      {transactions.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🌱</Text>
          <Text style={styles.emptyTitle}>no transactions yet bestie</Text>
          <Text style={styles.emptySub}>
            start adding income & expenses to see your bag grow
          </Text>
        </View>
      ) : (
        <FlatList
          data={grouped}
          keyExtractor={([key]) => key}
          contentContainerStyle={{ paddingBottom: 32, paddingHorizontal: Spacing.lg }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item: [month, txs] }) => (
            <View style={{ marginTop: 16 }}>
              <View style={styles.monthHeader}>
                <Text style={styles.monthLabel}>{month}</Text>
                <Text style={styles.monthCount}>{txs.length} transactions</Text>
              </View>
              {txs.map((tx) => (
                <TransactionItem
                  key={tx.id}
                  tx={tx}
                  onDelete={deleteTransaction}
                />
              ))}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  dlBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dlBtnText: { fontSize: 18 },
  summaryRow: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingVertical: 12,
  },
  summaryChip: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  summaryLabel: {
    fontSize: 10,
    color: Colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    ...Fonts.medium,
  },
  summaryVal: {
    fontSize: 14,
    ...Fonts.bold,
  },
  summaryDivider: {
    width: 1,
    height: 32,
    backgroundColor: Colors.border,
    alignSelf: 'center',
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 12,
    gap: 8,
  },
  filterTab: {
    flex: 1,
    paddingVertical: 7,
    paddingHorizontal: 8,
    borderRadius: Radius.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: 'rgba(167,139,250,0.15)',
    borderColor: Colors.accent,
  },
  filterText: {
    fontSize: 12,
    color: Colors.muted,
    ...Fonts.semibold,
  },
  filterTextActive: { color: Colors.accent },
  downloadBanner: {
    marginHorizontal: Spacing.lg,
    marginBottom: 4,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  downloadTitle: {
    fontSize: 13,
    ...Fonts.semibold,
    color: Colors.text,
  },
  downloadSub: {
    fontSize: 11,
    color: Colors.muted,
    marginTop: 2,
  },
  xlsxBadge: {
    backgroundColor: 'rgba(52,211,153,0.15)',
    borderRadius: Radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(52,211,153,0.3)',
  },
  xlsxBadgeText: {
    fontSize: 11,
    ...Fonts.bold,
    color: Colors.green,
  },
  monthHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  monthLabel: {
    fontSize: 13,
    ...Fonts.bold,
    color: Colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  monthCount: {
    fontSize: 11,
    color: Colors.muted,
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 14,
    marginBottom: 8,
    gap: 12,
  },
  txIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txIconText: { fontSize: 18 },
  txInfo: { flex: 1, gap: 4 },
  txTitle: {
    fontSize: 14,
    ...Fonts.semibold,
    color: Colors.text,
  },
  txMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  txDate: {
    fontSize: 11,
    color: Colors.muted,
  },
  txAmt: {
    fontSize: 15,
    ...Fonts.bold,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 40,
  },
  emptyEmoji: { fontSize: 52 },
  emptyTitle: {
    fontSize: 18,
    ...Fonts.bold,
    color: Colors.text,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 14,
    color: Colors.muted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
