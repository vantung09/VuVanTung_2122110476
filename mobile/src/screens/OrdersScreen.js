import { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getOrders } from '../api/endpoints';
import { Button, Empty, ErrorView, Loading } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { colors, STATUS_COLORS } from '../theme';
import { dateTime, money } from '../utils/format';

export default function OrdersScreen({ navigation }) {
  const { user } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setError(null);
    try {
      const res = await getOrders();
      setOrders(res.data);
    } catch (e) {
      setError(e.message);
    }
  }, [user]);

  // Reload every time the tab is opened, so new or cancelled orders show up.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  if (!user) {
    return (
      <Empty text="Đăng nhập để xem lịch sử đơn hàng.">
        <Button title="Đăng nhập" onPress={() => navigation.navigate('Login')} />
      </Empty>
    );
  }
  if (error) return <ErrorView message={error} onRetry={load} />;
  if (!orders) return <Loading />;

  return (
    <FlatList
      style={{ backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: 12, gap: 10, flexGrow: 1 }}
      data={orders}
      keyExtractor={(o) => o.code}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={async () => {
            setRefreshing(true);
            await load();
            setRefreshing(false);
          }}
        />
      }
      ListEmptyComponent={<Empty text="Bạn chưa có đơn hàng nào." />}
      renderItem={({ item }) => (
        <Pressable style={styles.card} onPress={() => navigation.navigate('OrderDetail', { code: item.code })}>
          <View style={styles.top}>
            <Text style={styles.code}>#{item.code}</Text>
            <StatusBadge status={item.status} label={item.status_label} />
          </View>
          <Text numberOfLines={1} style={{ color: colors.ink, marginVertical: 4 }}>
            {item.title}
          </Text>
          <View style={styles.top}>
            <Text style={{ color: colors.muted, fontSize: 12 }}>{dateTime(item.created_at)}</Text>
            <Text style={{ color: colors.rose, fontWeight: '800' }}>{money(item.total)}</Text>
          </View>
        </Pressable>
      )}
    />
  );
}

export function StatusBadge({ status, label }) {
  return (
    <Text style={[styles.badge, { backgroundColor: STATUS_COLORS[status] || colors.muted }]}>{label}</Text>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: colors.border },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  code: { fontWeight: '800', color: colors.ink },
  badge: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    overflow: 'hidden',
  },
});
