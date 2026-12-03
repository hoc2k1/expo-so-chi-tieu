import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useApp } from '../../contexts/AppContext';
import { TimeRangePreset, TransactionType } from '../../models/types';
import {
  formatCurrency,
  getDefaultMonthStartDisplay,
  getDefaultTodayEndDisplay,
  isTransactionInTimeRange,
} from '../../utils/formatters';
import { useFilterOptions } from '../../hooks/useFilterOptions';
import { usePullToRefresh } from '../../hooks/usePullToRefresh';
import { PieChartSvg } from '../../components/PieChartSvg';
import { BarChartSvg, BarChartItem } from '../../components/BarChartSvg';
import { DateRangePickerModal } from '../../components/DateRangePickerModal';
import { MultiSelectGridModal } from '../../components/MultiSelectGridModal';
import { BotanicalBackground, GardenCard } from '../../components/GardenDecor';
import { ChibiCategoryBadge, FadeInUpView } from '../../components/Motion';
import { EmptyState } from '../../components/ui/EmptyState';
import { TypeSwitcher } from '../../components/ui/TypeSwitcher';
import { OptionPills } from '../../components/ui/OptionPills';
import {
  TimeRangeBar,
  FilterDropdownRow,
  AppliedFilterBanners,
} from '../../components/ui/FilterBar';
import {
  useTheme,
  ThemeColors,
  Spacing,
  Radius,
  Typography,
  Shadows,
} from '../../constants/theme';

type StatsViewMode = 'category' | 'month' | 'year';

const VIEW_MODE_OPTIONS: { id: StatsViewMode; label: string }[] = [
  { id: 'category', label: 'Theo danh mục' },
  { id: 'month', label: 'Theo tháng' },
  { id: 'year', label: 'Theo năm' },
];

export default function StatisticsScreen() {
  const { transactions, categories, setTransactionFilter } = useApp();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const { categoryOptions, bankOptions } = useFilterOptions(transactions, categories);
  const { refreshControl, refreshKey } = usePullToRefresh();

  const currentYear = new Date().getFullYear();
  const [viewMode, setViewMode] = useState<StatsViewMode>('category');
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);
  const [selectedMonthKey, setSelectedMonthKey] = useState<string | null>(
    String(new Date().getMonth() + 1)
  );
  const [selectedYearKey, setSelectedYearKey] = useState<string | null>(String(currentYear));

  const [timeRange, setTimeRange] = useState<TimeRangePreset>('month');
  const [customStart, setCustomStart] = useState<string>(() => getDefaultMonthStartDisplay());
  const [customEnd, setCustomEnd] = useState<string>(() => getDefaultTodayEndDisplay());
  const [showDateModal, setShowDateModal] = useState(false);
  const [showBankModal, setShowBankModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);

  const [selectedSources, setSelectedSources] = useState<string[]>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [activeType, setActiveType] = useState<TransactionType>('expense');

  const baseFilteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (selectedSources.length > 0 && !selectedSources.includes(tx.source)) {
        return false;
      }
      if (selectedCategoryIds.length > 0 && !selectedCategoryIds.includes(tx.categoryId)) {
        return false;
      }
      return true;
    });
  }, [transactions, selectedSources, selectedCategoryIds]);

  const scopedTransactions = useMemo(() => {
    return baseFilteredTransactions.filter((tx) =>
      isTransactionInTimeRange(tx.timestamp, tx.date, timeRange, customStart, customEnd)
    );
  }, [baseFilteredTransactions, timeRange, customStart, customEnd]);

  const monthlyData = useMemo<BarChartItem[]>(() => {
    const buckets = Array.from({ length: 12 }, (_, idx) => ({
      key: String(idx + 1),
      label: `T${idx + 1}`,
      detailTitle: `Tháng ${idx + 1}/${selectedYear}`,
      income: 0,
      expense: 0,
      net: 0,
      count: 0,
    }));

    baseFilteredTransactions.forEach((tx) => {
      const d = new Date(tx.timestamp);
      if (d.getFullYear() !== selectedYear) return;
      const bucket = buckets[d.getMonth()];
      if (tx.type === 'income') bucket.income += tx.amount;
      else bucket.expense += tx.amount;
      bucket.count += 1;
    });

    buckets.forEach((b) => {
      b.net = b.income - b.expense;
    });
    return buckets;
  }, [baseFilteredTransactions, selectedYear]);

  const yearlyData = useMemo<BarChartItem[]>(() => {
    const map: Record<number, { income: number; expense: number; count: number }> = {};
    baseFilteredTransactions.forEach((tx) => {
      const y = new Date(tx.timestamp).getFullYear();
      if (!map[y]) map[y] = { income: 0, expense: 0, count: 0 };
      if (tx.type === 'income') map[y].income += tx.amount;
      else map[y].expense += tx.amount;
      map[y].count += 1;
    });

    return Object.keys(map)
      .map(Number)
      .sort((a, b) => a - b)
      .map((y) => ({
        key: String(y),
        label: String(y),
        detailTitle: `Năm ${y}`,
        income: map[y].income,
        expense: map[y].expense,
        net: map[y].income - map[y].expense,
        count: map[y].count,
      }));
  }, [baseFilteredTransactions]);

  const totalIncome = useMemo(
    () =>
      scopedTransactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0),
    [scopedTransactions]
  );

  const totalExpense = useMemo(
    () =>
      scopedTransactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0),
    [scopedTransactions]
  );

  const balanceDiff = totalIncome - totalExpense;

  const categoryBreakdown = useMemo(() => {
    const targetTxs = scopedTransactions.filter((t) => t.type === activeType);
    const totalTarget = activeType === 'expense' ? totalExpense : totalIncome;

    const map: Record<
      string,
      {
        categoryId: string;
        categoryName: string;
        total: number;
        count: number;
        icon: string;
        color: string;
      }
    > = {};

    targetTxs.forEach((t) => {
      if (!map[t.categoryId]) {
        const cat = categories.find((c) => c.id === t.categoryId);
        map[t.categoryId] = {
          categoryId: t.categoryId,
          categoryName: t.categoryName || cat?.name || 'Chưa phân loại',
          total: 0,
          count: 0,
          icon: cat?.icon || 'pricetag',
          color: cat?.color || colors.primary,
        };
      }
      map[t.categoryId].total += t.amount;
      map[t.categoryId].count += 1;
    });

    return Object.values(map)
      .map((item) => ({
        ...item,
        percentage: totalTarget > 0 ? (item.total / totalTarget) * 100 : 0,
      }))
      .sort((a, b) => b.total - a.total);
  }, [scopedTransactions, activeType, totalExpense, totalIncome, categories, colors.primary]);

  const handleDrillDown = (categoryId: string) => {
    setTransactionFilter({
      type: activeType,
      categoryIds: [categoryId],
      sources: selectedSources,
      timeRange,
      customStartDate: customStart,
      customEndDate: customEnd,
      searchQuery: '',
    });
    router.push('/(tabs)/transactions');
  };

  const handleDrillDownPeriod = (year: number, month?: number) => {
    const pad = (n: number) => String(n).padStart(2, '0');
    const start =
      month !== undefined
        ? `01/${pad(month)}/${year} 00:00`
        : `01/01/${year} 00:00`;
    const lastDay =
      month !== undefined ? new Date(year, month, 0).getDate() : 31;
    const endMonth = month !== undefined ? pad(month) : '12';
    const end = `${pad(lastDay)}/${endMonth}/${year} 23:59`;

    setTransactionFilter({
      type: 'all',
      categoryIds: selectedCategoryIds,
      sources: selectedSources,
      timeRange: 'custom',
      customStartDate: start,
      customEndDate: end,
      searchQuery: '',
    });
    router.push('/(tabs)/transactions');
  };

  const handleResetFilters = () => {
    setTimeRange('month');
    setSelectedYear(currentYear);
    setSelectedSources([]);
    setSelectedCategoryIds([]);
  };

  const hasActiveFilter =
    selectedSources.length > 0 ||
    selectedCategoryIds.length > 0 ||
    (viewMode === 'category' && timeRange !== 'month') ||
    (viewMode === 'month' && selectedYear !== currentYear);

  const displayBalanceDiff = useMemo(() => {
    if (viewMode === 'category') return balanceDiff;
    const list = viewMode === 'month' ? monthlyData : yearlyData;
    return list.reduce((sum, item) => sum + item.net, 0);
  }, [viewMode, balanceDiff, monthlyData, yearlyData]);

  const activeBarData = viewMode === 'month' ? monthlyData : yearlyData;
  const nonEmptyBarRows = useMemo(
    () => activeBarData.filter((item) => item.count > 0).slice().reverse(),
    [activeBarData]
  );

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <BotanicalBackground />
      <View style={styles.stickyFilterContainer}>
        <OptionPills
          options={VIEW_MODE_OPTIONS}
          value={viewMode}
          onChange={setViewMode}
        />

        {viewMode === 'category' && (
          <TimeRangeBar
            value={timeRange}
            onChange={setTimeRange}
            onCustomPress={() => setShowDateModal(true)}
          />
        )}

        {viewMode === 'month' && (
          <View style={styles.yearSelectorBar}>
            <Pressable
              style={({ pressed }) => [styles.yearArrowBtn, pressed && { opacity: 0.7 }]}
              onPress={() => setSelectedYear((y) => y - 1)}
              hitSlop={8}
            >
              <Ionicons name="chevron-back" size={18} color={colors.text} />
            </Pressable>
            <Text style={styles.yearSelectorText}>Năm {selectedYear}</Text>
            <Pressable
              style={({ pressed }) => [styles.yearArrowBtn, pressed && { opacity: 0.7 }]}
              onPress={() => setSelectedYear((y) => y + 1)}
              hitSlop={8}
            >
              <Ionicons name="chevron-forward" size={18} color={colors.text} />
            </Pressable>
          </View>
        )}

        <FilterDropdownRow
          selectedSourcesCount={selectedSources.length}
          selectedCategoriesCount={selectedCategoryIds.length}
          hasActiveFilter={hasActiveFilter}
          resetLabel="Mặc định"
          onOpenBankModal={() => setShowBankModal(true)}
          onOpenCategoryModal={() => setShowCategoryModal(true)}
          onReset={handleResetFilters}
        />

        <AppliedFilterBanners
          timeRange={viewMode === 'category' ? timeRange : 'all'}
          customStartDate={customStart}
          customEndDate={customEnd}
          activeCategoryIds={selectedCategoryIds}
          activeSources={selectedSources}
          categories={categories}
          onEditCustomDate={() => setShowDateModal(true)}
          onClearCategories={() => setSelectedCategoryIds([])}
          onClearSources={() => setSelectedSources([])}
        />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={refreshControl}
      >
        <FadeInUpView triggerKey={refreshKey} style={{ gap: Spacing.md }}>
        {/* Net Balance Card */}
        <GardenCard contentStyle={styles.balanceCard}>
          <Text style={styles.summaryLabel}>
            {viewMode === 'category'
              ? 'Chênh lệch (Số dư ròng)'
              : viewMode === 'month'
                ? `Số dư ròng năm ${selectedYear}`
                : 'Số dư ròng tất cả các năm'}
          </Text>
          <Text
            style={[
              styles.balanceValue,
              { color: displayBalanceDiff >= 0 ? colors.income : colors.expense },
            ]}
          >
            {displayBalanceDiff >= 0 ? '+' : '-'}
            {formatCurrency(displayBalanceDiff)}
          </Text>
        </GardenCard>

        {viewMode === 'category' ? (
          <>
            <TypeSwitcher
              value={activeType}
              onChange={setActiveType}
              expenseLabel="Cơ cấu Chi tiêu"
              incomeLabel="Cơ cấu Thu nhập"
              showIcons
            />

            {/* Donut Chart Card */}
            {categoryBreakdown.length > 0 && (
              <GardenCard variant="card" contentStyle={styles.pieContainer}>
                <Text style={styles.pieTitle}>
                  Phân bổ {activeType === 'expense' ? 'Chi tiêu' : 'Thu nhập'} theo danh mục
                </Text>
                <PieChartSvg
                  data={categoryBreakdown}
                  totalAmount={activeType === 'expense' ? totalExpense : totalIncome}
                  centerLabel={activeType === 'expense' ? 'Tổng chi' : 'Tổng thu'}
                  onPressSlice={(categoryId) => handleDrillDown(categoryId)}
                />
              </GardenCard>
            )}

            {/* Ranked Categories Breakdown */}
            <View style={styles.breakdownHeader}>
              <Text style={styles.breakdownTitle}>
                Xếp hạng {activeType === 'expense' ? 'khoản chi' : 'nguồn thu'} lớn nhất
              </Text>
              <Text style={styles.drillDownHint}>Chạm để xem chi tiết</Text>
            </View>

            {categoryBreakdown.length === 0 ? (
              <EmptyState
                title="Chưa có dữ liệu thống kê"
                subtitle={`Chưa có giao dịch ${activeType === 'expense' ? 'chi tiêu' : 'thu nhập'} phù hợp với bộ lọc hiện tại.`}
                mood="curious"
                mascotSize={88}
                ctaLabel={hasActiveFilter ? 'Đặt lại bộ lọc' : 'Thêm giao dịch mới'}
                ctaIcon={hasActiveFilter ? 'refresh' : 'add'}
                onCtaPress={() =>
                  hasActiveFilter
                    ? handleResetFilters()
                    : router.push('/modal/manual-transaction')
                }
              />
            ) : (
              categoryBreakdown.map((item, idx) => (
                <Pressable
                  key={item.categoryId}
                  style={({ pressed }) => [styles.catCard, pressed && { opacity: 0.85 }]}
                  onPress={() => handleDrillDown(item.categoryId)}
                >
                  <View style={styles.catCardTop}>
                    <View style={styles.rankBadge}>
                      <Text style={styles.rankText}>#{idx + 1}</Text>
                    </View>

                    <ChibiCategoryBadge icon={item.icon} color={item.color} size={40} />

                    <View style={styles.catInfo}>
                      <View style={styles.catNameRow}>
                        <Text style={styles.catName} numberOfLines={1}>
                          {item.categoryName}
                        </Text>
                        <Text style={styles.catCount}>({item.count} GD)</Text>
                      </View>
                      <Text style={styles.catPercent}>{item.percentage.toFixed(1)}% tổng</Text>
                    </View>

                    <View style={styles.catAmountBox}>
                      <Text
                        style={[
                          styles.catAmount,
                          { color: activeType === 'expense' ? colors.expense : colors.income },
                        ]}
                      >
                        {formatCurrency(item.total)}
                      </Text>
                      <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                    </View>
                  </View>

                  <View style={styles.progressTrack}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${Math.max(item.percentage, 2)}%`,
                          backgroundColor: item.color,
                        },
                      ]}
                    />
                  </View>
                </Pressable>
              ))
            )}
          </>
        ) : (
          <>
            {activeBarData.length > 0 && (
              <GardenCard variant="card" contentStyle={styles.pieContainer}>
                <Text style={styles.pieTitle}>
                  {viewMode === 'month'
                    ? `Thu & Chi các tháng năm ${selectedYear}`
                    : 'Thu & Chi qua các năm'}
                </Text>
                <BarChartSvg
                  data={activeBarData}
                  selectedKey={viewMode === 'month' ? selectedMonthKey : selectedYearKey}
                  onSelect={(key) =>
                    viewMode === 'month'
                      ? setSelectedMonthKey(key)
                      : setSelectedYearKey(key)
                  }
                />
              </GardenCard>
            )}

            <View style={styles.breakdownHeader}>
              <Text style={styles.breakdownTitle}>
                {viewMode === 'month'
                  ? `Chi tiết từng tháng (${selectedYear})`
                  : 'Chi tiết từng năm'}
              </Text>
              <Text style={styles.drillDownHint}>Chạm để xem giao dịch</Text>
            </View>

            {nonEmptyBarRows.length === 0 ? (
              <EmptyState
                title="Chưa có dữ liệu thống kê"
                subtitle={
                  viewMode === 'month'
                    ? `Chưa có giao dịch nào trong năm ${selectedYear} phù hợp với bộ lọc.`
                    : 'Chưa có giao dịch nào phù hợp với bộ lọc hiện tại.'
                }
                mood="curious"
                mascotSize={88}
                ctaLabel={hasActiveFilter ? 'Đặt lại bộ lọc' : 'Thêm giao dịch mới'}
                ctaIcon={hasActiveFilter ? 'refresh' : 'add'}
                onCtaPress={() =>
                  hasActiveFilter
                    ? handleResetFilters()
                    : router.push('/modal/manual-transaction')
                }
              />
            ) : (
              nonEmptyBarRows.map((item) => (
                <Pressable
                  key={item.key}
                  style={({ pressed }) => [styles.catCard, pressed && { opacity: 0.85 }]}
                  onPress={() =>
                    viewMode === 'month'
                      ? handleDrillDownPeriod(selectedYear, Number(item.key))
                      : handleDrillDownPeriod(Number(item.key))
                  }
                >
                  <View style={styles.periodRowTop}>
                    <View style={styles.catNameRow}>
                      <Text style={styles.catName}>{item.detailTitle}</Text>
                      <Text style={styles.catCount}>({item.count} GD)</Text>
                    </View>
                    <View style={styles.catAmountBox}>
                      <Text
                        style={[
                          styles.catAmount,
                          { color: item.net >= 0 ? colors.income : colors.expense },
                        ]}
                      >
                        {item.net >= 0 ? '+' : '-'}
                        {formatCurrency(item.net)}
                      </Text>
                      <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                    </View>
                  </View>

                  <View style={styles.periodMetricsRow}>
                    <Text style={[styles.periodMetricText, { color: colors.income }]}>
                      Thu: +{formatCurrency(item.income)}
                    </Text>
                    <Text style={[styles.periodMetricText, { color: colors.expense }]}>
                      Chi: -{formatCurrency(item.expense)}
                    </Text>
                  </View>
                </Pressable>
              ))
            )}
          </>
        )}
        </FadeInUpView>
      </ScrollView>

      <DateRangePickerModal
        visible={showDateModal}
        initialStart={customStart}
        initialEnd={customEnd}
        onClose={() => setShowDateModal(false)}
        onApply={(s, e) => {
          setCustomStart(s);
          setCustomEnd(e);
          setTimeRange('custom');
        }}
      />

      <MultiSelectGridModal
        visible={showBankModal}
        title="Lọc theo Ngân hàng & Ví điện tử"
        options={bankOptions}
        selectedIds={selectedSources}
        columns={2}
        allLabel="Tất cả ngân hàng/ví"
        onClose={() => setShowBankModal(false)}
        onApply={(selected) => setSelectedSources(selected)}
      />

      <MultiSelectGridModal
        visible={showCategoryModal}
        title="Lọc theo Phân loại"
        options={categoryOptions}
        selectedIds={selectedCategoryIds}
        columns={2}
        allLabel="Tất cả phân loại"
        onClose={() => setShowCategoryModal(false)}
        onApply={(selected) => setSelectedCategoryIds(selected)}
      />
    </SafeAreaView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    stickyFilterContainer: {
      backgroundColor: 'transparent',
      paddingHorizontal: Spacing.base,
      paddingTop: Spacing.sm,
      paddingBottom: Spacing.sm,
      gap: Spacing.sm + 2,
      zIndex: 10,
    },
    scrollView: {
      flex: 1,
    },
    content: {
      padding: Spacing.base,
      paddingBottom: Spacing.xxxl,
      gap: Spacing.md,
    },
    balanceCard: {
      paddingHorizontal: Spacing.base,
      paddingVertical: Spacing.md + 2,
      borderRadius: Radius.xl,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    summaryLabel: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: '600',
    },
    balanceValue: {
      ...Typography.amountLg,
      fontSize: 18,
    },
    pieContainer: {
      padding: Spacing.base,
      alignItems: 'center',
    },
    pieTitle: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '700',
      marginBottom: Spacing.xs,
    },
    breakdownHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: Spacing.xs,
    },
    breakdownTitle: {
      ...Typography.subtitle,
      color: colors.text,
    },
    drillDownHint: {
      ...Typography.caption,
      color: colors.textMuted,
    },
    catCard: {
      backgroundColor: colors.surface,
      borderRadius: Radius.xl,
      padding: Spacing.base,
      borderWidth: 1,
      borderColor: colors.border,
      gap: Spacing.sm,
      ...Shadows.card,
    },
    catCardTop: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
    },
    rankBadge: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rankText: {
      color: colors.textSecondary,
      fontSize: 11,
      fontWeight: '800',
      fontVariant: ['tabular-nums'],
    },
    catInfo: {
      flex: 1,
      gap: 2,
    },
    catNameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    catName: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '700',
      flexShrink: 1,
    },
    catCount: {
      color: colors.textSecondary,
      fontSize: 12,
    },
    catPercent: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: '600',
    },
    catAmountBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.xs,
    },
    catAmount: {
      ...Typography.amountMd,
      fontSize: 15,
    },
    progressTrack: {
      height: 7,
      backgroundColor: colors.surfaceSecondary,
      borderRadius: Radius.pill,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: Radius.pill,
    },
    yearSelectorBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.surface,
      borderRadius: Radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs + 2,
    },
    yearArrowBtn: {
      width: 32,
      height: 32,
      borderRadius: Radius.md,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    yearSelectorText: {
      color: colors.text,
      fontSize: 15,
      fontWeight: '700',
    },
    periodRowTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: Spacing.sm,
    },
    periodMetricsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingTop: Spacing.xs,
      borderTopWidth: 1,
      borderTopColor: colors.divider,
    },
    periodMetricText: {
      ...Typography.amountMd,
      fontSize: 12,
      fontWeight: '600',
    },
  });
