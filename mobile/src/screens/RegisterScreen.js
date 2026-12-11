import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { Button, Field, styles as ui } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

export default function RegisterScreen({ navigation }) {
  const { signUp } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', password: '', password_confirmation: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const err = (k) => errors[k]?.[0];

  const submit = async () => {
    setLoading(true);
    setErrors({});
    setMessage(null);
    try {
      await signUp({ ...form, email: form.email.trim() });
      navigation.goBack();
    } catch (e) {
      setErrors(e.errors || {});
      setMessage(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 20 }}>
      <Text style={[ui.h2, { fontSize: 24, marginBottom: 16 }]}>Tạo tài khoản</Text>
      <Field label="Họ tên" value={form.name} onChangeText={set('name')} error={err('name')} />
      <Field label="Email" value={form.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address" error={err('email')} />
      <Field label="Số điện thoại" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" error={err('phone')} />
      <Field label="Địa chỉ" value={form.address} onChangeText={set('address')} error={err('address')} />
      <Field label="Mật khẩu" value={form.password} onChangeText={set('password')} secureTextEntry error={err('password')} />
      <Field label="Nhập lại mật khẩu" value={form.password_confirmation} onChangeText={set('password_confirmation')} secureTextEntry />
      {message && !Object.keys(errors).length ? <Text style={[ui.error, { fontSize: 14, marginBottom: 10 }]}>{message}</Text> : null}
      <Button title="Đăng ký" loading={loading} onPress={submit} />
    </ScrollView>
  );
}
