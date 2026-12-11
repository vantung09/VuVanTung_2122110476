import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setAuthToken } from '../api/client';
import * as api from '../api/endpoints';

const TOKEN_KEY = 'tf.token';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // Restore the saved token and check it is still valid.
  useEffect(() => {
    (async () => {
      const token = await AsyncStorage.getItem(TOKEN_KEY);
      if (token) {
        setAuthToken(token);
        try {
          const res = await api.me();
          setUser(res.data);
        } catch {
          setAuthToken(null);
          await AsyncStorage.removeItem(TOKEN_KEY);
        }
      }
      setReady(true);
    })();
  }, []);

  const saveSession = useCallback(async (res) => {
    setAuthToken(res.token);
    await AsyncStorage.setItem(TOKEN_KEY, res.token);
    setUser(res.data);
  }, []);

  const signIn = useCallback(async (email, password) => saveSession(await api.login(email, password)), [saveSession]);
  const signUp = useCallback(async (payload) => saveSession(await api.register(payload)), [saveSession]);

  const signOut = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // token may already be invalid; sign out locally anyway
    }
    setAuthToken(null);
    await AsyncStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, ready, signIn, signUp, signOut, setUser }),
    [user, ready, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
