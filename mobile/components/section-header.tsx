import { StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/palette';

type SectionHeaderProps = {
  title: string;
  actionLabel?: string;
};

/** 小节标题组件统一视觉层级，避免不同页面出现样式漂移。 */
export function SectionHeader({ title, actionLabel }: SectionHeaderProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {actionLabel ? <Text style={styles.action}>{actionLabel}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    color: palette.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  action: {
    color: palette.accentStrong,
    fontSize: 12,
    fontWeight: '700',
  },
});
