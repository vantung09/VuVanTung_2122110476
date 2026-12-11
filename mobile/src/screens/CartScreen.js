import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Button, Empty } from '../components/ui';
import { useCart } from '../context/CartContext';
import { colors } from '../theme';
import { money } from '../utils/format';
import { QtyBtn } from './ProductDetailScreen';

export default function CartScreen({ navigation }) {
  const cart = useCart();

  if (!cart.items.length) {
    return (
      <Empty text="Giỏ hàng của bạn đang trống.">
        <Button title="Xem bó hoa" onPress={() => navigation.navigate('HomeTab')} />
      </Empty>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={cart.items}
        keyExtractor={(i) => String(i.id)}
        contentContainerStyle={{ padding: 12, gap: 10 }}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Image source={{ uri: item.image }} style={styles.img} />
            <View style={{ flex: 1 }}>
              <Text numberOfLines={2} style={styles.name}>
                {item.name}
              </Text>
              <Text style={styles.price}>{money(item.price)}</Text>
              <View style={styles.qty}>
                <QtyBtn label="−" onPress={() => cart.setQuantity(item.id, item.quantity - 1)} />
                <Text style={{ fontWeight: '700', color: colors.ink }}>{item.quantity}</Text>
                <QtyBtn label="+" onPress={() => cart.setQuantity(item.id, item.quantity + 1)} />
                <Text style={styles.remove} onPress={() => cart.remove(item.id)}>
                  Xóa
                </Text>
              </View>
            </View>
          </View>
        )}
      />
      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={{ color: colors.muted }}>Tạm tính ({cart.count} sản phẩm)</Text>
          <Text style={styles.total}>{money(cart.subtotal)}</Text>
        </View>
        <Button title="Tiến hành đặt hàng" onPress={() => navigation.navigate('Checkout')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: colors.surface,
    padding: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  img: { width: 84, height: 96, borderRadius: 10, backgroundColor: colors.goldLight },
  name: { fontWeight: '600', color: colors.ink },
  price: { color: colors.rose, fontWeight: '700', marginVertical: 4 },
  qty: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  remove: { marginLeft: 'auto', color: colors.danger },
  footer: { padding: 16, backgroundColor: colors.surface, borderTopWidth: 1, borderColor: colors.border },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  total: { fontSize: 18, fontWeight: '800', color: colors.ink },
});
