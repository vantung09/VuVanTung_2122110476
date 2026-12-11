import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { checkPromotion, createOrder } from '../api/endpoints';
import { Button, Field, styles as ui } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { colors } from '../theme';
import { money } from '../utils/format';

const PAYMENTS = [
  { key: 'cod', label: 'Tiền mặt khi nhận hoa (COD)' },
  { key: 'bank_transfer', label: 'Chuyển khoản ngân hàng' },
  { key: 'momo', label: 'Ví MoMo' },
  { key: 'vnpay', label: 'VNPay' },
];
const DAYS = [
  { key: 0, label: 'Hôm nay' },
  { key: 1, label: 'Ngày mai' },
  { key: 2, label: 'Ngày kia' },
];
const SLOTS = ['08:00 – 10:00', '10:00 – 12:00', '14:00 – 16:00', '16:00 – 18:00', '18:00 – 20:00'];

export default function CheckoutScreen({ navigation }) {
  const cart = useCart();
  const { user } = useAuth();
  const [form, setForm] = useState({
    customer_name: user?.name || '',
    customer_phone: user?.phone || '',
    customer_email: user?.email || '',
    address: user?.address || '',
    card_message: '',
    note: '',
  });
  const [payment, setPayment] = useState('cod');
  const [day, setDay] = useState(1);
  const [slot, setSlot] = useState(SLOTS[1]);
  const [promoInput, setPromoInput] = useState('');
  const [promo, setPromo] = useState(null);
  const [promoMsg, setPromoMsg] = useState(null);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // A promo applies to a subtotal; drop it if the cart changes.
  useEffect(() => setPromo(null), [cart.subtotal]);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const applyPromo = async () => {
    if (!promoInput.trim()) return;
    setPromoMsg(null);
    try {
      const res = await checkPromotion(promoInput.trim(), cart.subtotal);
      setPromo(res.data);
      setPromoMsg({ ok: true, text: `Đã áp dụng ${res.data.code}: -${money(res.data.discount_amount)}` });
    } catch (e) {
      setPromo(null);
      setPromoMsg({ ok: false, text: e.message });
    }
  };

  const submit = async () => {
    setSubmitting(true);
    setErrors({});
    setMessage(null);
    try {
      const res = await createOrder({
        ...form,
        items: cart.items.map((i) => ({ product_id: i.id, quantity: i.quantity })),
        payment_method: payment,
        delivery_day: day,
        delivery_slot: slot,
        promo_code: promo?.code,
      });
      cart.clear();
      navigation.replace('OrderSuccess', { order: res.data });
    } catch (e) {
      setErrors(e.errors || {});
      setMessage(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const err = (k) => errors[k]?.[0];
  const total = Math.max(0, cart.subtotal - (promo?.discount_amount || 0));

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Text style={[ui.h2, { marginBottom: 12 }]}>Thông tin người nhận</Text>
        <Field label="Họ tên *" value={form.customer_name} onChangeText={set('customer_name')} error={err('customer_name')} />
        <Field
          label="Số điện thoại *"
          value={form.customer_phone}
          onChangeText={set('customer_phone')}
          keyboardType="phone-pad"
          error={err('customer_phone')}
        />
        <Field
          label="Email"
          value={form.customer_email}
          onChangeText={set('customer_email')}
          keyboardType="email-address"
          autoCapitalize="none"
          error={err('customer_email')}
        />
        <Field label="Địa chỉ giao hoa *" value={form.address} onChangeText={set('address')} error={err('address')} />

        <Text style={styles.section}>Thời gian giao</Text>
        <Options items={DAYS} value={day} onChange={setDay} />
        <Options items={SLOTS.map((s) => ({ key: s, label: s }))} value={slot} onChange={setSlot} />

        <Text style={styles.section}>Thanh toán</Text>
        {PAYMENTS.map((p) => (
          <Pressable key={p.key} onPress={() => setPayment(p.key)} style={styles.radioRow}>
            <View style={[styles.radio, payment === p.key && styles.radioOn]} />
            <Text style={{ color: colors.ink }}>{p.label}</Text>
          </Pressable>
        ))}

        <Field
          style={{ marginTop: 12 }}
          label="Lời nhắn trên thiệp"
          value={form.card_message}
          onChangeText={set('card_message')}
          multiline
          error={err('card_message')}
        />
        <Field label="Ghi chú cho tiệm" value={form.note} onChangeText={set('note')} error={err('note')} />

        <Text style={styles.section}>Mã khuyến mãi</Text>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Field
            style={{ flex: 1, marginBottom: 0 }}
            value={promoInput}
            onChangeText={setPromoInput}
            autoCapitalize="characters"
            placeholder="Nhập mã"
          />
          <Button title="Áp dụng" variant="outline" onPress={applyPromo} />
        </View>
        {promoMsg ? (
          <Text style={{ color: promoMsg.ok ? colors.success : colors.danger, marginTop: 6 }}>{promoMsg.text}</Text>
        ) : null}
        {err('promo_code') ? <Text style={ui.error}>{err('promo_code')}</Text> : null}

        <View style={[ui.card, { marginTop: 20 }]}>
          <Row label={`Tạm tính (${cart.count})`} value={money(cart.subtotal)} />
          {promo ? <Row label={`Giảm (${promo.code})`} value={`-${money(promo.discount_amount)}`} /> : null}
          <Row label="Tổng thanh toán" value={money(total)} bold />
        </View>

        {message ? <Text style={[ui.error, { fontSize: 14, marginTop: 12 }]}>{message}</Text> : null}
        <Button
          title="Đặt hàng"
          style={{ marginTop: 16 }}
          loading={submitting}
          disabled={!cart.items.length}
          onPress={submit}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Options({ items, value, onChange }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
      {items.map((it) => (
        <Pressable key={it.key} onPress={() => onChange(it.key)} style={[styles.opt, value === it.key && styles.optOn]}>
          <Text style={{ color: value === it.key ? '#fff' : colors.ink }}>{it.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function Row({ label, value, bold }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 3 }}>
      <Text style={{ color: bold ? colors.ink : colors.muted, fontWeight: bold ? '800' : '400' }}>{label}</Text>
      <Text style={{ color: bold ? colors.rose : colors.ink, fontWeight: bold ? '800' : '600' }}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { fontWeight: '700', color: colors.ink, fontSize: 16, marginTop: 8, marginBottom: 8 },
  opt: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  optOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  radioRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: colors.border },
  radioOn: { borderColor: colors.rose, backgroundColor: colors.rose },
});
