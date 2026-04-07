import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/palette';

/** 页面兜底提示，避免路由异常时出现英文模板页面。 */
export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: '页面未找到' }} />
      <View style={styles.container}>
        <Text style={styles.title}>当前页面还没有准备好</Text>
        <Text style={styles.subtitle}>
          你可以先回到首页继续体验剪映前端原型，后续我们再按功能逐步补齐。
        </Text>

        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>回到首页</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: palette.background,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: palette.textPrimary,
  },
  subtitle: {
    marginTop: 12,
    fontSize: 14,
    lineHeight: 22,
    color: palette.textSecondary,
    textAlign: 'center',
  },
  link: {
    marginTop: 18,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 999,
    backgroundColor: palette.accent,
  },
  linkText: {
    fontSize: 14,
    fontWeight: '700',
    color: palette.textPrimary,
  },
});
