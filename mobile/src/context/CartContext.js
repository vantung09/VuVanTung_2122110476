import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CART_KEY = 'tf.cart';
const CartContext = createContext(null);

/** Cart is kept on the device; the server re-checks prices and stock when the order is placed. */
export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CART_KEY)
      .then((raw) => raw && setItems(JSON.parse(raw)))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(CART_KEY, JSON.stringify(items)).catch(() => {});
  }, [items, loaded]);

  const value = useMemo(() => {
    const add = (product, quantity = 1) =>
      setItems((prev) => {
        const found = prev.find((i) => i.id === product.id);
        const max = product.stock ?? 99;
        if (found) {
          return prev.map((i) => (i.id === product.id ? { ...i, quantity: Math.min(max, i.quantity + quantity) } : i));
        }
        return [
          ...prev,
          {
            id: product.id,
            name: product.name,
            image: product.image,
            price: product.effective_price,
            stock: product.stock,
            quantity: Math.min(max, quantity),
          },
        ];
      });

    const setQuantity = (id, quantity) =>
      setItems((prev) =>
        quantity <= 0
          ? prev.filter((i) => i.id !== id)
          : prev.map((i) => (i.id === id ? { ...i, quantity: Math.min(i.stock ?? 99, quantity) } : i)),
      );

    const remove = (id) => setItems((prev) => prev.filter((i) => i.id !== id));
    const clear = () => setItems([]);

    const count = items.reduce((s, i) => s + i.quantity, 0);
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);

    return { items, add, setQuantity, remove, clear, count, subtotal };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
