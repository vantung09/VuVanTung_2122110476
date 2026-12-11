import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { updateProfile } from '../api/endpoints';
import { Button, Empty, Field, styles as ui } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';
import { colors } from '../theme';

export default function AccountScreen({ navigation }) {
  const { user, signOut, setUser } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '', address: '' });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) setForm({ name: user.name || '', phone: user.phone || '', address: user.address || '' });
  }, [user]);

  if (!user) {
    return (
      <Empty text="Bạn chưa đăng nhập.">
        <Button title="Đăng nhập" onPress={() => navigation.navigate('Login')} />
        <Button title="Đăng ký" variant="outline" style={{ marginTop: 10 }} onPress={() => navigation.navigate('Register')} />
        <Text style={{ color: colors.muted, fontSize: 11, marginTop: 24 }}>API: {API_URL}</Text>
      </Empty>
    );
  }

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    setErrors({});
    setMessage(null);
    try {
      const res = await updateProfile(form);
      setUser(res.data);
      setMessage({ ok: true, text: res.message });
    } catch (e) {
      setErrors(e.errors || {});
      setMessage({ ok: false, text: e.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 20 }}>
      <View style={[ui.card, { marginBottom: 20 }]}>
        <Text style={ui.h2}>{user.name}</Text>
        <Text style={{ color: colors.muted }}>{user.email}</Text>
      </View>
      <Field label="Họ tên" value={form.name} onChangeText={set('name')} error={errors.name?.[0]} />
      <Field label="Số điện thoại" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" error={errors.phone?.[0]} />
      <Field label="Địa chỉ giao hoa mặc định" value={form.address} onChangeText={set('address')} error={errors.address?.[0]} />
      {message ? (
        <Text style={{ color: message.ok ? colors.success : colors.danger, marginBottom: 10 }}>{message.text}</Text>
      ) : null}
      <Button title="Lưu thông tin" loading={saving} onPress={save} />
      <Button title="Đăng xuất" variant="outline" style={{ marginTop: 12 }} onPress={signOut} />
    </ScrollView>
  );
}
