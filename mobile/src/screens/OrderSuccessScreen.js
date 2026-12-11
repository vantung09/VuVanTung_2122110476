import { ScrollView, Text, View } from 'react-native';
import { Button, styles as ui } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';
import { date, money } from '../utils/format';

export default function OrderSuccessScreen({ route, navigation }) {
  const { order } = route.params;
  const { user } = useAuth();

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 20, alignItems: 'stretch' }}>
      <Text style={{ fontSize: 48, textAlign: 'center' }}>💐</Text>
      <Text style={[ui.h2, { textAlign: 'center', fontSize: 22 }]}>Đặt hàng thành công!</Text>
      <Text style={{ textAlign: 'center', color: colors.muted, marginVertical: 8 }}>
        Mã đơn của bạn là <Text style={{ fontWeight: '800', color: colors.ink }}>{order.code}</Text>
      </Text>
      <View style={[ui.card, { marginVertical: 16 }]}>
        {order.items?.map((it) => (
          <Text key={it.id} style={{ color: colors.ink, marginBottom: 4 }}>
            {it.quantity} × {it.name} — {money(it.line_total)}
          </Text>
        ))}
        <Text style={{ color: colors.muted, marginTop: 8 }}>
          Giao {date(order.delivery_date)} · {order.delivery_slot}
        </Text>
        <Text style={{ color: colors.muted }}>{order.address}</Text>
        <Text style={{ fontWeight: '800', color: colors.rose, marginTop: 8, fontSize: 16 }}>
          Tổng: {money(order.total)}
        </Text>
      </View>
      {user ? (
        <Button
          title="Xem đơn hàng của tôi"
          variant="outline"
          style={{ marginBottom: 10 }}
          onPress={() => navigation.navigate('Tabs', { screen: 'OrdersTab' })}
        />
      ) : null}
      <Button title="Tiếp tục mua sắm" onPress={() => navigation.navigate('Tabs', { screen: 'HomeTab' })} />
    </ScrollView>
  );
}
