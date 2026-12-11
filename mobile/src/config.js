import { Platform } from 'react-native';

// Base URL of the Laravel REST API (v1).
// Set EXPO_PUBLIC_API_URL in mobile/.env, e.g. EXPO_PUBLIC_API_URL=http://192.168.1.10:8000/api/v1
// Defaults: Android emulator reaches the host machine at 10.0.2.2, iOS simulator / web at localhost.
const fallback = Platform.OS === 'android' ? 'http://10.0.2.2:8000/api/v1' : 'http://localhost:8000/api/v1';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL || fallback).replace(/\/+$/, '');
