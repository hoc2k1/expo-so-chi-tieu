import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useApp } from '../../contexts/AppContext';
import { PendingTransaction, Transaction } from '../../models/types';
import { formatCurrency, formatRelativeTime } from '../../utils/formatters';
import { useCategoryMap } from '../../hooks/useFilterOptions';
import { usePullToRefresh } from '../../hooks/usePullToRefresh';
import { ConfirmModal } from '../../components/ConfirmModal';
import { BotanicalBackground } from '../../components/GardenDecor';
import { ChibiCategoryBadge, FadeInUpView, SpringPressable } from '../../components/Motion';
import { HeroBalanceCard } from '../../components/HeroBalanceCard';
import { PendingTransactionCard } from '../../components/PendingTransactionCard';
import { PieChartSvg, PieSliceItem } from '../../components/PieChartSvg';
import { EmptyState } from '../../components/ui/EmptyState';
import {
  useTheme,
  ThemeColors,
  Spacing,
  Radius,
  Typography,
  TouchTarget,
  Shadows,
} from '../../constants/theme';

interface QuickActionTileProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  color: string;
  bgColor: string;
  onPress: () => void;
}

const QuickActionTile: React.FC<QuickActionTileProps> = ({
  icon,
  label,
  color,
  bgColor,
  onPress,
}) => {
  const { colors } = useTheme();
  return (
    <SpringPressable
      style={quickStyles.tile}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View
        style={[
          quickStyles.circle,
          {
            backgroundColor: bgColor,
            borderColor: `${color}2E`,
          },
        ]}
      >
        <Ionicons name={icon} size={23} color={color} />
      </View>
      <Text style={[quickStyles.label, { color: colors.text }]} numberOfLines={1}>
        {label}
      </Text>
    </SpringPressable>
  );
};

const quickStyles = StyleSheet.create({
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs + 2,
  },
  circle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 11.5,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default function OverviewScreen() {
  const {
    transactions,
    categories,
    pendingTransactions,
    isPermissionGranted,
    isPostNotificationGranted,
    requestPermission,
    requestPostNotificationPermission,
    syncCachedNotifications,
    deletePending,
    batchDeletePending,
    showToast,
  } = useApp();

  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const categoryMap = useCategoryMap(categories);
  const { refreshControl, refreshKey } = usePullToRefresh();

  const [isBatchMode, setIsBatchMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [expandedContentId, setExpandedContentId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    title: string;
    message: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  const {
    monthlyIncome,
    monthlyExpense,
    monthlyBalance,
    currentMonthLabel,
    expenseSlices,
  } = useMemo(() => {
    const now = new Date();
    const curMonth = now.getMonth();
    const curYear = now.getFullYear();

    let inc = 0;
    let exp = 0;
    const catTotals: Record<string, { name: string; total: number; count: number; color: string }> = {};

    for (const tx of transactions) {
      const d = new Date(tx.timestamp);
      if (d.getMonth() === curMonth && d.getFullYear() === curYear) {
        if (tx.type === 'income') {
          inc += tx.amount;
        } else {
          exp += tx.amount;
          if (!catTotals[tx.categoryId]) {
            const cat = categoryMap[tx.categoryId];
            catTotals[tx.categoryId] = {
              name: tx.categoryName || cat?.name || 'Khác',
              total: 0,
              count: 0,
              color: cat?.color || colors.expense,
            };
          }
          catTotals[tx.categoryId].total += tx.amount;
          catTotals[tx.categoryId].count += 1;
        }
      }
    }

    const sortedSlices: PieSliceItem[] = Object.entries(catTotals)
      .map(([categoryId, info]) => ({
        categoryId,
        categoryName: info.name,
        total: info.total,
        count: info.count,
        color: info.color,
        percentage: exp > 0 ? (info.total / exp) * 100 : 0,
      }))
      .sort((a, b) => b.total - a.total);

    return {
      monthlyIncome: inc,
      monthlyExpense: exp,
      monthlyBalance: inc - exp,
      currentMonthLabel: `Tháng ${curMonth + 1}/${curYear}`,
      expenseSlices: sortedSlices,
    };
  }, [transactions, categoryMap, colors.expense]);

  const recentTransactions = useMemo(
    () => [...transactions].sort((a, b) => b.timestamp - a.timestamp).slice(0, 5),
    [transactions]
  );

  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      const next = selectedIds.filter((item) => item !== id);
      setSelectedIds(next);
      if (next.length === 0) setIsBatchMode(false);
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleLongPressItem = (id: string) => {
    if (!isBatchMode) {
      setIsBatchMode(true);
      setSelectedIds([id]);
    } else {
      toggleSelect(id);
    }
  };

  const handleSelectAll = () => {
    if (selectedIds.length === pendingTransactions.length) {
      setSelectedIds([]);
      setIsBatchMode(false);
    } else {
      setSelectedIds(pendingTransactions.map((p) => p.id));
    }
  };

  const exitBatchMode = () => {
    setIsBatchMode(false);
    setSelectedIds([]);
  };

  const handleBatchDelete = () => {
    if (selectedIds.length === 0) return;
    setDeleteConfirm({
      title: 'Xác nhận xóa hàng chờ',
      message: `Bạn có chắc chắn muốn xóa ${selectedIds.length} thông báo khỏi hàng chờ?`,
      onConfirm: async () => {
        const count = selectedIds.length;
        await batchDeletePending(selectedIds);
        setSelectedIds([]);
        setIsBatchMode(false);
        showToast(`Đã xóa ${count} thông báo khỏi hàng chờ`, 'info');
      },
    });
  };

  const handleDeleteSingle = (item: PendingTransaction) => {
    setDeleteConfirm({
      title: 'Bỏ qua thông báo',
      message: `Bạn có chắc muốn bỏ qua thông báo ${item.source} (${formatCurrency(item.amount)})?`,
      onConfirm: async () => {
        await deletePending(item.id);
        showToast('Đã bỏ qua thông báo', 'info');
      },
    });
  };

  const handleBatchClassify = () => {
    if (selectedIds.length === 0) return;
    router.push({
      pathname: '/modal/classify',
      params: { batchIds: JSON.stringify(selectedIds) },
    });
    setIsBatchMode(false);
    setSelectedIds([]);
  };

  const renderRecentTxRow = (tx: Transaction, index: number) => {
    const isIncome = tx.type === 'income';
    const cat = categoryMap[tx.categoryId];
    const catColor = cat?.color || (isIncome ? colors.income : colors.expense);
    const catIcon = (cat?.icon || (isIncome ? 'arrow-down' : 'cart')) as any;
    const isLast = index === recentTransactions.length - 1;

    return (
      <Pressable
        key={tx.id}
        style={({ pressed }) => [
          styles.recentRow,
          isLast && styles.recentRowLast,
          pressed && { opacity: 0.76 },
        ]}
        onPress={() => router.push('/(tabs)/transactions')}
        accessibilityRole="button"
      >
        <ChibiCategoryBadge icon={catIcon} color={catColor} size={42} shape="circle" />
        <View style={styles.recentInfo}>
          <Text style={styles.recentTitle} numberOfLines={1}>
            {tx.note || tx.categoryName}
          </Text>
          <Text style={styles.recentMeta} numberOfLines={1}>
            {tx.categoryName} • {tx.source} • {formatRelativeTime(tx.timestamp)}
          </Text>
        </View>
        <Text
          style={[
            styles.recentAmount,
            { color: isIncome ? colors.income : colors.expense },
          ]}
        >
          {isIncome ? '+ ' : '- '}
          {formatCurrency(tx.amount)}
        </Text>
      </Pressable>
    );
  };

  const ListHeader = (
    <View style={styles.headerSection}>
      {/* Greeting Header */}
      <View style={styles.greetingHeader}>
        <View style={styles.greetingTextCol}>
          <Text style={styles.greetingSub}>Xin chào! 👋</Text>
          <Text style={styles.greetingTitle}>Sổ Chi Tiêu</Text>
        </View>
        <SpringPressable
          style={styles.settingsIconBtn}
          onPress={() => router.push('/(tabs)/settings')}
          hitSlop={TouchTarget.hitSlop}
          accessibilityLabel="Mở cài đặt"
        >
          <Ionicons name="settings-outline" size={20} color={colors.text} />
        </SpringPressable>
      </View>

      {Platform.OS === 'android' && !isPermissionGranted && (
        <View style={styles.permBanner}>
          <View style={styles.permIconBox}>
            <Ionicons name="notifications-off" size={20} color={colors.warning} />
          </View>
          <View style={styles.permTextContainer}>
            <Text style={styles.permTitle}>Chưa cấp quyền đọc thông báo</Text>
            <Text style={styles.permSubtitle}>
              Cần cấp quyền để tự động bắt thông báo biến động số dư khi chạy ngầm
            </Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.permBtn, pressed && { opacity: 0.85 }]}
            onPress={() => requestPermission()}
            accessibilityRole="button"
          >
            <Text style={styles.permBtnText}>Cấp quyền</Text>
          </Pressable>
        </View>
      )}

      {Platform.OS === 'android' && isPermissionGranted && !isPostNotificationGranted && (
        <View style={styles.permBanner}>
          <View style={styles.permIconBox}>
            <Ionicons name="notifications-outline" size={20} color={colors.primary} />
          </View>
          <View style={styles.permTextContainer}>
            <Text style={styles.permTitle}>Bật Bubble số chờ ngoài icon</Text>
            <Text style={styles.permSubtitle}>
              Cho phép thông báo để hiển thị số giao dịch đang chờ ngay ngoài icon ứng dụng
            </Text>
          </View>
          <SpringPressable
            style={styles.permBtn}
            onPress={() => requestPostNotificationPermission()}
            accessibilityRole="button"
          >
            <Text style={styles.permBtnText}>Bật ngay</Text>
          </SpringPressable>
        </View>
      )}

      <HeroBalanceCard
        currentMonthLabel={currentMonthLabel}
        monthlyBalance={monthlyBalance}
        monthlyIncome={monthlyIncome}
        monthlyExpense={monthlyExpense}
        onOpenStatistics={() => router.push('/(tabs)/statistics')}
      />

      {/* 4 Pastel Quick Actions matching existing app screens/actions */}
      <View style={styles.quickActionsGrid}>
        <QuickActionTile
          icon="wallet"
          label="Thêm GD"
          color={colors.quickGreen}
          bgColor={colors.quickGreenBg}
          onPress={() => router.push('/modal/manual-transaction')}
        />
        <QuickActionTile
          icon="bar-chart"
          label="Thống kê"
          color={colors.quickBlue}
          bgColor={colors.quickBlueBg}
          onPress={() => router.push('/(tabs)/statistics')}
        />
        {Platform.OS === 'android' ? (
          <QuickActionTile
            icon="sync"
            label="Đồng bộ"
            color={colors.quickCoral}
            bgColor={colors.quickCoralBg}
            onPress={() =>
              syncCachedNotifications({ forceRescan: true, showFeedbackToast: true })
            }
          />
        ) : (
          <QuickActionTile
            icon="receipt"
            label="Sổ giao dịch"
            color={colors.quickCoral}
            bgColor={colors.quickCoralBg}
            onPress={() => router.push('/(tabs)/transactions')}
          />
        )}
        <QuickActionTile
          icon="pricetags"
          label="Phân loại"
          color={colors.quickPurple}
          bgColor={colors.quickPurpleBg}
          onPress={() => router.push('/(tabs)/categories')}
        />
      </View>

      {/* Pending Queue Unified Cluster Card Top */}
      <View style={styles.pendingCardTop}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.cardTitleLeft}>
            <View
              style={[
                styles.miniHeaderIcon,
                {
                  backgroundColor:
                    pendingTransactions.length > 0 ? colors.expenseSoft : colors.primarySoft,
                },
              ]}
            >
              <Ionicons
                name="notifications"
                size={14}
                color={pendingTransactions.length > 0 ? colors.expense : colors.primary}
              />
            </View>
            <Text style={styles.cardHeaderTitle}>Hàng chờ phân loại</Text>
            {pendingTransactions.length > 0 && (
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>{pendingTransactions.length}</Text>
              </View>
            )}
          </View>
          {pendingTransactions.length > 0 && (
            <Text style={styles.longPressHint}>Nhấn giữ để chọn nhiều</Text>
          )}
        </View>
      </View>
    </View>
  );

  const ListFooter = (
    <View>
      {/* Pending Queue Unified Cluster Card Bottom */}
      <View style={styles.pendingCardBottom} />

      <View style={styles.footerSections}>
      {expenseSlices.length > 0 && (
        <View style={styles.dashboardCard}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardTitleLeft}>
              <View style={[styles.miniHeaderIcon, { backgroundColor: colors.primarySoft }]}>
                <Ionicons name="pie-chart" size={14} color={colors.primary} />
              </View>
              <Text style={styles.cardHeaderTitle}>Chi tiêu theo danh mục</Text>
            </View>
            <Pressable
              onPress={() => router.push('/(tabs)/statistics')}
              hitSlop={TouchTarget.hitSlop}
              style={({ pressed }) => [styles.seeAllBtn, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.seeAllText}>Xem chi tiết</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.info} />
            </Pressable>
          </View>

          <PieChartSvg
            data={expenseSlices}
            totalAmount={monthlyExpense}
            centerLabel="Tổng chi"
            layout="horizontal"
            onPressSlice={() => router.push('/(tabs)/statistics')}
          />
        </View>
      )}

      {recentTransactions.length > 0 && (
        <View style={styles.dashboardCard}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.cardTitleLeft}>
              <View style={[styles.miniHeaderIcon, { backgroundColor: colors.infoSoft }]}>
                <Ionicons name="time" size={14} color={colors.info} />
              </View>
              <Text style={styles.cardHeaderTitle}>Giao dịch gần nhất</Text>
            </View>
            <Pressable
              onPress={() => router.push('/(tabs)/transactions')}
              hitSlop={TouchTarget.hitSlop}
              style={({ pressed }) => [styles.seeAllBtn, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.seeAllText}>Xem tất cả</Text>
              <Ionicons name="chevron-forward" size={14} color={colors.info} />
            </Pressable>
          </View>

          <View style={styles.recentList}>
            {recentTransactions.map((tx, idx) => renderRecentTxRow(tx, idx))}
          </View>
        </View>
      )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <BotanicalBackground />

      {isBatchMode && (
        <View style={styles.batchHeaderBar}>
          <View style={styles.batchHeaderLeft}>
            <Pressable
              style={({ pressed }) => [styles.batchCloseBtn, pressed && { opacity: 0.7 }]}
              onPress={exitBatchMode}
              hitSlop={TouchTarget.hitSlop}
            >
              <Ionicons name="close" size={20} color={colors.text} />
            </Pressable>
            <Text style={styles.batchCountText}>
              Đã chọn {selectedIds.length}/{pendingTransactions.length}
            </Text>
          </View>

          <Pressable
            style={({ pressed }) => [styles.selectAllBtn, pressed && { opacity: 0.75 }]}
            onPress={handleSelectAll}
          >
            <Ionicons
              name={
                selectedIds.length === pendingTransactions.length
                  ? 'checkbox'
                  : 'square-outline'
              }
              size={18}
              color={colors.primary}
            />
            <Text style={styles.selectAllText}>
              {selectedIds.length === pendingTransactions.length
                ? 'Bỏ chọn hết'
                : 'Chọn tất cả'}
            </Text>
          </Pressable>
        </View>
      )}

      <FadeInUpView triggerKey={refreshKey} style={{ flex: 1 }}>
        <FlatList
          data={pendingTransactions}
          keyExtractor={(item) => item.id}
          refreshControl={refreshControl}
          renderItem={({ item, index }) => (
            <View style={styles.pendingCardMiddle}>
              <PendingTransactionCard
                item={item}
                index={index}
                grouped
                isLast={index === pendingTransactions.length - 1}
                isBatchMode={isBatchMode}
                isSelected={selectedIds.includes(item.id)}
                isExpanded={expandedContentId === item.id}
                onToggleSelect={toggleSelect}
                onLongPress={handleLongPressItem}
                onToggleExpand={(id) =>
                  setExpandedContentId((prev) => (prev === id ? null : id))
                }
                onDelete={handleDeleteSingle}
                onClassify={(id) =>
                  router.push({ pathname: '/modal/classify', params: { pendingId: id } })
                }
              />
            </View>
          )}
          ListHeaderComponent={ListHeader}
          ListFooterComponent={ListFooter}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.pendingCardMiddle}>
              <EmptyState
                compact
                plain
                title="Hàng chờ đang trống"
                subtitle="Thông báo biến động số dư sẽ tự động xuất hiện tại đây."
                mood="chill"
              />
            </View>
          }
        />
      </FadeInUpView>

      {isBatchMode && selectedIds.length > 0 && (
        <View style={styles.batchFooter}>
          <Pressable
            style={({ pressed }) => [styles.batchDeleteBtn, pressed && { opacity: 0.8 }]}
            onPress={handleBatchDelete}
          >
            <Ionicons name="trash-outline" size={18} color={colors.expense} />
            <Text style={styles.batchDeleteBtnText}>Xóa ({selectedIds.length})</Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [styles.batchClassifyBtn, pressed && { opacity: 0.85 }]}
            onPress={handleBatchClassify}
          >
            <Ionicons name="checkmark-done" size={18} color={colors.onPrimary} />
            <Text style={styles.batchClassifyBtnText}>
              Phân loại ({selectedIds.length})
            </Text>
          </Pressable>
        </View>
      )}

      <ConfirmModal
        visible={!!deleteConfirm}
        title={deleteConfirm?.title || ''}
        message={deleteConfirm?.message || ''}
        confirmText="Xác nhận xóa"
        cancelText="Hủy"
        type="danger"
        onCancel={() => setDeleteConfirm(null)}
        onConfirm={async () => {
          if (deleteConfirm) {
            await deleteConfirm.onConfirm();
            setDeleteConfirm(null);
          }
        }}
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
    listContent: {
      paddingHorizontal: Spacing.base,
      paddingTop: Spacing.sm,
      paddingBottom: Spacing.xxxl + 28,
    },
    headerSection: {
      gap: Spacing.base,
      marginBottom: 0,
    },
    greetingHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: Spacing.xs,
    },
    greetingTextCol: {
      gap: 1,
    },
    greetingSub: {
      color: colors.textSecondary,
      fontSize: 13,
      fontWeight: '600',
    },
    greetingTitle: {
      ...Typography.display,
      fontSize: 22,
      lineHeight: 28,
      color: colors.text,
    },
    settingsIconBtn: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      ...Shadows.card,
    },
    permBanner: {
      backgroundColor: colors.warningSoft,
      borderWidth: 1,
      borderColor: colors.warningBorder,
      padding: Spacing.md,
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: Radius.xl,
      gap: Spacing.md,
    },
    permIconBox: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.surface,
      alignItems: 'center',
      justifyContent: 'center',
    },
    permTextContainer: {
      flex: 1,
    },
    permTitle: {
      color: colors.text,
      fontWeight: '700',
      fontSize: 13,
    },
    permSubtitle: {
      color: colors.textSecondary,
      fontSize: 11,
      marginTop: 2,
      lineHeight: 15,
    },
    permBtn: {
      backgroundColor: colors.warning,
      paddingHorizontal: Spacing.md,
      minHeight: TouchTarget.minSize - 6,
      borderRadius: Radius.pill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    permBtnText: {
      color: colors.onPrimary,
      fontWeight: '700',
      fontSize: 12,
    },
    quickActionsGrid: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      paddingVertical: Spacing.xs,
      gap: Spacing.sm,
    },
    pendingCardTop: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: Radius.xl,
      borderTopRightRadius: Radius.xl,
      borderTopWidth: 1,
      borderLeftWidth: 1,
      borderRightWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: Spacing.base,
      paddingTop: Spacing.base,
      paddingBottom: Spacing.md,
      marginTop: Spacing.xs,
    },
    pendingCardMiddle: {
      backgroundColor: colors.surface,
      borderLeftWidth: 1,
      borderRightWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: Spacing.base,
    },
    pendingCardBottom: {
      backgroundColor: colors.surface,
      borderBottomLeftRadius: Radius.xl,
      borderBottomRightRadius: Radius.xl,
      borderBottomWidth: 1,
      borderLeftWidth: 1,
      borderRightWidth: 1,
      borderColor: colors.border,
      height: Spacing.base,
    },
    countBadge: {
      backgroundColor: colors.expenseSoft,
      borderColor: colors.expenseBorder,
      borderWidth: 1,
      paddingHorizontal: Spacing.sm,
      paddingVertical: 2,
      borderRadius: Radius.pill,
    },
    countBadgeText: {
      color: colors.expense,
      fontSize: 12,
      fontWeight: '700',
    },
    longPressHint: {
      ...Typography.caption,
      color: colors.textMuted,
    },
    footerSections: {
      marginTop: Spacing.base,
      gap: Spacing.base,
    },
    dashboardCard: {
      backgroundColor: colors.surface,
      borderRadius: Radius.xl,
      borderWidth: 1,
      borderColor: colors.border,
      padding: Spacing.base,
      gap: Spacing.md,
      ...Shadows.card,
    },
    cardHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    cardTitleLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
    },
    miniHeaderIcon: {
      width: 26,
      height: 26,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardHeaderTitle: {
      color: colors.text,
      fontSize: 15,
      fontWeight: '700',
    },
    seeAllBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
    },
    seeAllText: {
      color: colors.info,
      fontSize: 12.5,
      fontWeight: '600',
    },
    recentList: {
      gap: 0,
    },
    recentRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: Spacing.sm + 2,
      borderBottomWidth: 1,
      borderBottomColor: colors.divider,
      gap: Spacing.md,
    },
    recentRowLast: {
      borderBottomWidth: 0,
      paddingBottom: 2,
    },
    recentInfo: {
      flex: 1,
      gap: 2,
    },
    recentTitle: {
      color: colors.text,
      fontSize: 14,
      fontWeight: '600',
    },
    recentMeta: {
      color: colors.textMuted,
      fontSize: 11.5,
    },
    recentAmount: {
      ...Typography.amountMd,
      fontSize: 14.5,
    },
    batchHeaderBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.surfaceElevated,
      paddingHorizontal: Spacing.base,
      paddingVertical: Spacing.sm,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    batchHeaderLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.sm,
    },
    batchCloseBtn: {
      width: TouchTarget.minSize,
      height: TouchTarget.minSize,
      borderRadius: Radius.md,
      backgroundColor: colors.surfaceSecondary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    batchCountText: {
      color: colors.text,
      fontSize: 15,
      fontWeight: '700',
    },
    selectAllBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.primarySoft,
      paddingHorizontal: Spacing.md,
      minHeight: TouchTarget.minSize - 4,
      borderRadius: Radius.pill,
      gap: 6,
    },
    selectAllText: {
      color: colors.primary,
      fontSize: 13,
      fontWeight: '700',
    },
    batchFooter: {
      position: 'absolute',
      bottom: Spacing.base,
      left: Spacing.base,
      right: Spacing.base,
      flexDirection: 'row',
      gap: Spacing.md,
      backgroundColor: colors.surfaceElevated,
      padding: Spacing.md,
      borderRadius: Radius.xl,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      ...Shadows.hero,
    },
    batchDeleteBtn: {
      flex: 1,
      minHeight: TouchTarget.minSize,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.expenseSoft,
      borderRadius: Radius.pill,
      borderWidth: 1,
      borderColor: colors.expenseBorder,
      gap: 6,
    },
    batchDeleteBtnText: {
      color: colors.expense,
      fontWeight: '700',
      fontSize: 14,
    },
    batchClassifyBtn: {
      flex: 2,
      minHeight: TouchTarget.minSize,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary,
      borderRadius: Radius.pill,
      gap: 6,
    },
    batchClassifyBtnText: {
      color: colors.onPrimary,
      fontWeight: '700',
      fontSize: 14,
    },
  });
