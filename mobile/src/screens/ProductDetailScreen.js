import { useCallback, useEffect, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { getProduct } from '../api/endpoints';
import ProductCard from '../components/ProductCard';
import { Button, ErrorView, Loading } from '../components/ui';
import { useCart } from '../context/CartContext';
import { colors } from '../theme';
import { money } from '../utils/format';

export default function ProductDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const cart = useCart();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [qty, setQty] = useState(1);

  const load = useCallback(() => {
    setError(null);
    setData(null);
    getProduct(id)
      .then((res) => setData(res))
      .catch((e) => setError(e.message));
  }, [id]);

  useEffect(load, [load]);

  if (error) return <ErrorView message={error} onRetry={load} />;
  if (!data) return <Loading />;

  const p = data.data;

  const addToCart = (goToCart) => {
    cart.add(p, qty);
    if (goToCart) {
      navigation.navigate('Tabs', { screen: 'CartTab' });
    } else if (Platform.OS === 'web') {
      window.alert(`Đã thêm ${qty} × ${p.name} vào giỏ hàng.`);
    } else {
      Alert.alert('Đã thêm vào giỏ', `${qty} × ${p.name}`);
    }
  };

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ paddingBottom: 32 }}>
      <Image source={{ uri: p.image }} style={styles.image} contentFit="cover" />
      <View style={{ padding: 16 }}>
        {p.category ? <Text style={styles.category}>{p.category.name}</Text> : null}
        <Text style={styles.name}>{p.name}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10, marginVertical: 6 }}>
          <Text style={styles.price}>{money(p.effective_price)}</Text>
          {p.on_sale ? <Text style={styles.oldPrice}>{money(p.price)}</Text> : null}
        </View>
        <Text style={{ color: p.in_stock ? colors.success : colors.danger, marginBottom: 10 }}>
          {p.in_stock ? `Còn ${p.stock} bó · Đã bán ${p.sold_count}` : 'Tạm hết hàng'}
        </Text>
        {p.flowers ? <Text style={styles.meta}>🌷 {p.flowers}</Text> : null}
        {p.brand ? <Text style={styles.meta}>Nguồn hoa: {p.brand.name}{p.brand.origin ? ` · ${p.brand.origin}` : ''}</Text> : null}
        {p.description ? <Text style={styles.desc}>{p.description}</Text> : null}

        {p.composition?.length ? (
          <View style={{ marginTop: 12 }}>
            <Text style={styles.section}>Thành phần bó hoa</Text>
            {p.composition.map((c) => (
              <View key={c.name} style={styles.compRow}>
                {c.image ? <Image source={{ uri: c.image }} style={styles.compImg} /> : null}
                <Text style={{ flex: 1, color: colors.ink }}>{c.name}</Text>
                <Text style={{ color: colors.muted }}>× {c.qty}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {p.in_stock ? (
          <>
            <View style={styles.qtyRow}>
              <Text style={styles.section}>Số lượng</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <QtyBtn label="−" onPress={() => setQty((v) => Math.max(1, v - 1))} />
                <Text style={{ fontSize: 16, fontWeight: '700', color: colors.ink }}>{qty}</Text>
                <QtyBtn label="+" onPress={() => setQty((v) => Math.min(p.stock, v + 1))} />
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button title="Thêm vào giỏ" variant="outline" style={{ flex: 1 }} onPress={() => addToCart(false)} />
              <Button title="Mua ngay" style={{ flex: 1 }} onPress={() => addToCart(true)} />
            </View>
          </>
        ) : null}

        {data.related?.length ? (
          <View style={{ marginTop: 24 }}>
            <Text style={styles.section}>Có thể bạn cũng thích</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 }}>
              {data.related.slice(0, 4).map((r) => (
                <View key={r.id} style={{ width: '50%' }}>
                  <ProductCard product={r} onPress={() => navigation.push('ProductDetail', { id: r.id, name: r.name })} />
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

export function QtyBtn({ label, onPress }) {
  return (
    <Pressable onPress={onPress} style={styles.qtyBtn}>
      <Text style={{ fontSize: 18, color: colors.ink }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', aspectRatio: 1, backgroundColor: colors.goldLight },
  category: { color: colors.gold, fontWeight: '700', textTransform: 'uppercase', fontSize: 12 },
  name: { fontSize: 22, fontWeight: '800', color: colors.ink, marginTop: 4 },
  price: { fontSize: 20, fontWeight: '800', color: colors.rose },
  oldPrice: { color: colors.muted, textDecorationLine: 'line-through' },
  meta: { color: colors.muted, marginBottom: 4 },
  desc: { color: colors.ink, lineHeight: 21, marginTop: 8 },
  section: { fontWeight: '700', color: colors.ink, fontSize: 16, marginBottom: 8 },
  compRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 4 },
  compImg: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.goldLight },
  qtyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 16 },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
});
