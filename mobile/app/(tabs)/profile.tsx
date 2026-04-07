import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenShell } from '@/components/screen-shell';
import { SectionHeader } from '@/components/section-header';
import { palette } from '@/constants/palette';
import { creatorCenterCards, profileMetrics } from '@/data/mock';

/** 个人页聚合账号能力、素材空间和创作者中心入口。 */
export default function ProfileScreen() {
  return (
    <ScreenShell
      subtitle="这里先承载账号侧入口和素材空间，方便后面逐项补能力。"
      title="我的">
      <View style={styles.userCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>剪</Text>
        </View>
        <View style={styles.userBody}>
          <Text style={styles.userName}>创作实验室</Text>
          <Text style={styles.userTag}>安卓前端优先搭建中</Text>
        </View>
        <MaterialCommunityIcons color={palette.textPrimary} name="chevron-right" size={24} />
      </View>

      <View style={styles.metricRow}>
        {profileMetrics.map((item) => (
          <View key={item.label} style={styles.metricCard}>
            <Text style={styles.metricValue}>{item.value}</Text>
            <Text style={styles.metricLabel}>{item.label}</Text>
          </View>
        ))}
      </View>

      <SectionHeader title="创作者中心" />
      <View style={styles.cardList}>
        {creatorCenterCards.map((item) => (
          <View key={item.title} style={styles.centerCard}>
            <View style={[styles.centerIcon, { backgroundColor: item.tint }]}>
              <Ionicons color={palette.textPrimary} name={item.icon} size={18} />
            </View>
            <View style={styles.centerBody}>
              <Text style={styles.centerTitle}>{item.title}</Text>
              <Text style={styles.centerDescription}>{item.description}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderRadius: 28,
    padding: 20,
    backgroundColor: palette.cardStrong,
    borderWidth: 1,
    borderColor: palette.border,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.accent,
  },
  avatarText: {
    color: palette.textPrimary,
    fontSize: 24,
    fontWeight: '800',
  },
  userBody: {
    flex: 1,
    gap: 6,
  },
  userName: {
    color: palette.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  userTag: {
    color: palette.textSecondary,
    fontSize: 13,
  },
  metricRow: {
    flexDirection: 'row',
    gap: 12,
  },
  metricCard: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 24,
    paddingVertical: 18,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  metricValue: {
    color: palette.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  metricLabel: {
    marginTop: 6,
    color: palette.textMuted,
    fontSize: 12,
  },
  cardList: {
    gap: 12,
  },
  centerCard: {
    flexDirection: 'row',
    gap: 14,
    borderRadius: 24,
    padding: 16,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  centerIcon: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerBody: {
    flex: 1,
    gap: 4,
  },
  centerTitle: {
    color: palette.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  centerDescription: {
    color: palette.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
});
