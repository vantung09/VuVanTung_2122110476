import { useCallback, useEffect, useState } from 'react';
import { Alert, Platform, ScrollView, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { cancelOrder, getOrder } from '../api/endpoints';
import { Button, ErrorView, Loading, styles as ui } from '../components/ui';
import { colors } from '../theme';
import { date, dateTime, money } from '../utils/format';
import { StatusBadge } from './OrdersScreen';

const PAYMENT_LABELS = { cod: 'COD', bank_transfer: 'Chuyển khoản', momo: 'MoMo', vnpay: 'VNPay' };

function confirm(message) {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(message));
  return new Promise((resolve) =>
    Alert.alert('Xác nhận', message, [
      { text: 'Không', style: 'cancel', onPress: () => resolve(false) },
      { text: 'Hủy đơn', style: 'destructive', onPress: () => resolve(true) },
    ]),
  );
}

export default function OrderDetailScreen({ route }) {
  const { code } = route.params;
  const [order, setOrder] = useState(null);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(() => {
    setError(null);
    getOrder(code)
      .then((res) => setOrder(res.data))
      .catch((e) => setError(e.message));
  }, [code]);

  useEffect(load, [load]);

  const cancel = async () => {
    if (!(await confirm(`Hủy đơn ${code}?`))) return;
    setCancelling(true);
    try {
      const res = await cancelOrder(code, 'Khách hủy qua ứng dụng.');
      setOrder(res.data);
    } catch (e) {
      setError(e.message);
    } finally {
      setCancelling(false);
    }
  };

  if (error) return <ErrorView message={error} onRetry={load} />;
  if (!order) return <Loading />;

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}>
      <View style={[ui.card, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
        <View>
          <Text style={ui.h2}>#{order.code}</Text>
          <Text style={{ color: colors.muted, fontSize: 12 }}>{dateTime(order.created_at)}</Text>
        </View>
        <StatusBadge status={order.status} label={order.status_label} />
      </View>

      <View style={ui.card}>
        {order.items.map((it) => (
          <View key={it.id} style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
            <Image source={{ uri: it.image }} style={{ width: 56, height: 64, borderRadius: 8 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.ink, fontWeight: '600' }}>{it.name}</Text>
              <Text style={{ color: colors.muted }}>
                {it.quantity} × {money(it.unit_price)}
              </Text>
            </View>
            <Text style={{ color: colors.ink, fontWeight: '700' }}>{money(it.line_total)}</Text>
          </View>
        ))}
        <Line label="Tạm tính" value={money(order.subtotal)} />
        {order.discount_amount > 0 ? <Line label={`Giảm (${order.promo_code})`} value={`-${money(order.discount_amount)}`} /> : null}
        <Line label="Tổng thanh toán" value={money(order.total)} bold />
      </View>

      <View style={ui.card}>
        <Line label="Người nhận" value={`${order.customer_name} · ${order.customer_phone}`} />
        <Line label="Địa chỉ" value={order.address} />
        <Line label="Giao lúc" value={`${date(order.delivery_date)} · ${order.delivery_slot}`} />
        <Line label="Thanh toán" value={PAYMENT_LABELS[order.payment_method] || order.payment_method} />
        {order.card_message ? <Line label="Thiệp" value={`“${order.card_message}”`} /> : null}
        {order.cancel_reason ? <Line label="Lý do hủy" value={order.cancel_reason} /> : null}
      </View>

      {order.histories?.length ? (
        <View style={ui.card}>
          <Text style={{ fontWeight: '700', color: colors.ink, marginBottom: 8 }}>Lịch sử đơn hàng</Text>
          {order.histories.map((h, i) => (
            <View key={i} style={{ marginBottom: 8 }}>
              <Text style={{ color: colors.ink, fontWeight: '600' }}>
                {h.label} <Text style={{ color: colors.muted, fontWeight: '400', fontSize: 12 }}>· {dateTime(h.created_at)}</Text>
              </Text>
              {h.note ? <Text style={{ color: colors.muted }}>{h.note}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}

      {order.can_cancel ? <Button title="Hủy đơn hàng" variant="danger" loading={cancelling} onPress={cancel} /> : null}
    </ScrollView>
  );
}

function Line({ label, value, bold }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginVertical: 3 }}>
      <Text style={{ color: colors.muted }}>{label}</Text>
      <Text style={{ flexShrink: 1, textAlign: 'right', color: bold ? colors.rose : colors.ink, fontWeight: bold ? '800' : '500' }}>
        {value}
      </Text>
    </View>
  );
}
