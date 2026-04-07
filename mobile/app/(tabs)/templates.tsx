import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FeatureCard } from '@/components/feature-card';
import { ScreenShell } from '@/components/screen-shell';
import { SectionHeader } from '@/components/section-header';
import { palette } from '@/constants/palette';
import { templateCategories, templateCollections } from '@/data/mock';

/** 模板页展示不同题材的内容包装方案，方便后续接入合作接口。 */
export default function TemplatesScreen() {
  return (
    <ScreenShell
      subtitle="先用本地模板数据驱动页面，后续可直接替换成剪映合作接口返回。"
      title="模板中心">
      <View style={styles.categoryRow}>
        {templateCategories.map((item) => (
          <Pressable key={item.name} style={styles.categoryPill}>
            <Ionicons color={palette.accent} name={item.icon} size={16} />
            <Text style={styles.categoryText}>{item.name}</Text>
          </Pressable>
        ))}
      </View>

      <SectionHeader actionLabel="筛选" title="编辑精选" />
      <View style={styles.collectionList}>
        {templateCollections.map((item) => (
          <FeatureCard
            key={item.title}
            badge={item.badge}
            description={item.description}
            gradient={item.gradient}
            meta={item.meta}
            onPress={() => router.push('/editor')}
            title={item.title}
          />
        ))}
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: palette.card,
    borderWidth: 1,
    borderColor: palette.border,
  },
  categoryText: {
    color: palette.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  collectionList: {
    gap: 14,
  },
});
