import { Platform, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { CartProvider, useCart } from './src/context/CartContext';
import { Loading } from './src/components/ui';
import { colors } from './src/theme';
import HomeScreen from './src/screens/HomeScreen';
import ProductDetailScreen from './src/screens/ProductDetailScreen';
import CartScreen from './src/screens/CartScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import OrderSuccessScreen from './src/screens/OrderSuccessScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import OrderDetailScreen from './src/screens/OrderDetailScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import AccountScreen from './src/screens/AccountScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bg, primary: colors.rose, card: colors.surface, text: colors.ink },
};

const icon = (glyph) => ({ color }) => <Text style={{ fontSize: 18, color }}>{glyph}</Text>;

function Tabs() {
  const { count } = useCart();
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.rose,
        tabBarInactiveTintColor: colors.muted,
        headerTitleStyle: { fontWeight: '800', color: colors.ink },
      }}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ title: 'Tùng Flower', tabBarLabel: 'Cửa hàng', tabBarIcon: icon('✿') }} />
      <Tab.Screen
        name="CartTab"
        component={CartScreen}
        options={{ title: 'Giỏ hàng', tabBarIcon: icon('🛒'), tabBarBadge: count || undefined }}
      />
      <Tab.Screen name="OrdersTab" component={OrdersScreen} options={{ title: 'Đơn hàng', tabBarIcon: icon('📦') }} />
      <Tab.Screen name="AccountTab" component={AccountScreen} options={{ title: 'Tài khoản', tabBarIcon: icon('👤') }} />
    </Tab.Navigator>
  );
}

function Root() {
  const { ready } = useAuth();
  if (!ready) return <Loading />;

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator screenOptions={{ headerTintColor: colors.ink, headerBackTitle: 'Quay lại' }}>
        <Stack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
        <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={({ route }) => ({ title: route.params?.name || 'Sản phẩm' })} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Thanh toán' }} />
        <Stack.Screen name="OrderSuccess" component={OrderSuccessScreen} options={{ title: 'Hoàn tất', headerBackVisible: false }} />
        <Stack.Screen name="OrderDetail" component={OrderDetailScreen} options={({ route }) => ({ title: `Đơn #${route.params.code}` })} />
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Đăng nhập', presentation: 'modal' }} />
        <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Đăng ký', presentation: 'modal' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const webFrame = {
  flex: 1,
  width: '100%',
  maxWidth: 480,
  alignSelf: 'center',
  borderLeftWidth: 1,
  borderRightWidth: 1,
  borderColor: colors.border,
};

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <CartProvider>
          <StatusBar style="dark" />
          {/* On web, keep a phone-sized column so the layout matches the native app on wide screens. */}
          <View style={Platform.OS === 'web' ? webFrame : { flex: 1 }}>
            <Root />
          </View>
        </CartProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
