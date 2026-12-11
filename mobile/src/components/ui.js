import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../theme';

export function Button({ title, onPress, loading, disabled, variant = 'primary', style }) {
  const isOutline = variant === 'outline';
  const isDanger = variant === 'danger';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.btn,
        isOutline && styles.btnOutline,
        isDanger && styles.btnDanger,
        (disabled || loading) && { opacity: 0.5 },
        pressed && { opacity: 0.8 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isOutline ? colors.ink : '#fff'} />
      ) : (
        <Text style={[styles.btnText, isOutline && { color: colors.ink }]}>{title}</Text>
      )}
    </Pressable>
  );
}

export function Field({ label, error, style, ...props }) {
  return (
    <View style={[{ marginBottom: 12 }, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        placeholderTextColor="#a8978b"
        style={[styles.input, error && { borderColor: colors.danger }, props.multiline && { height: 80, textAlignVertical: 'top' }]}
        {...props}
      />
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

export function Loading() {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={colors.gold} />
    </View>
  );
}

export function ErrorView({ message, onRetry }) {
  return (
    <View style={styles.center}>
      <Text style={{ color: colors.danger, textAlign: 'center', marginBottom: 12 }}>{message}</Text>
      {onRetry ? <Button title="Thử lại" onPress={onRetry} variant="outline" /> : null}
    </View>
  );
}

export function Empty({ text, children }) {
  return (
    <View style={styles.center}>
      <Text style={{ color: colors.muted, marginBottom: 12, textAlign: 'center' }}>{text}</Text>
      {children}
    </View>
  );
}

export const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: colors.bg },
  btn: {
    backgroundColor: colors.ink,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  btnOutline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.ink },
  btnDanger: { backgroundColor: colors.danger },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  label: { color: colors.ink, fontWeight: '600', marginBottom: 6 },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.ink,
  },
  error: { color: colors.danger, marginTop: 4, fontSize: 12 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  h2: { fontSize: 18, fontWeight: '700', color: colors.ink },
});
