import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { Button, Field, styles as ui } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

export default function LoginScreen({ navigation }) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setLoading(true);
    setError(null);
    try {
      await signIn(email.trim(), password);
      navigation.goBack();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={{ backgroundColor: colors.bg }} contentContainerStyle={{ padding: 20 }}>
      <Text style={[ui.h2, { fontSize: 24, marginBottom: 4 }]}>Chào mừng trở lại 🌷</Text>
      <Text style={{ color: colors.muted, marginBottom: 20 }}>Đăng nhập để theo dõi đơn hoa của bạn.</Text>
      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Field label="Mật khẩu" value={password} onChangeText={setPassword} secureTextEntry onSubmitEditing={submit} />
      {error ? <Text style={[ui.error, { fontSize: 14, marginBottom: 10 }]}>{error}</Text> : null}
      <Button title="Đăng nhập" loading={loading} onPress={submit} />
      <Button
        title="Chưa có tài khoản? Đăng ký"
        variant="outline"
        style={{ marginTop: 12 }}
        onPress={() => navigation.replace('Register')}
      />
    </ScrollView>
  );
}
