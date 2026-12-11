import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { colors } from '../theme';
import { money } from '../utils/format';

export default function ProductCard({ product, onPress }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
      <View>
        <Image source={{ uri: product.image }} style={styles.image} contentFit="cover" transition={200} />
        {product.on_sale ? <Text style={[styles.badge, { backgroundColor: colors.rose }]}>Giảm giá</Text> : null}
        {!product.on_sale && product.is_new ? <Text style={styles.badge}>Mới</Text> : null}
        {!product.in_stock ? <Text style={[styles.badge, styles.soldOut]}>Hết hàng</Text> : null}
      </View>
      <View style={{ padding: 10 }}>
        <Text numberOfLines={2} style={styles.name}>
          {product.name}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 6 }}>
          <Text style={styles.price}>{money(product.effective_price)}</Text>
          {product.on_sale ? <Text style={styles.oldPrice}>{money(product.price)}</Text> : null}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    overflow: 'hidden',
    margin: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: { width: '100%', aspectRatio: 0.85, backgroundColor: colors.goldLight },
  name: { color: colors.ink, fontWeight: '600', minHeight: 36, marginBottom: 4 },
  price: { color: colors.rose, fontWeight: '700' },
  oldPrice: { color: colors.muted, textDecorationLine: 'line-through', fontSize: 12 },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: colors.gold,
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    overflow: 'hidden',
  },
  soldOut: { left: undefined, right: 8, backgroundColor: colors.dark },
});
