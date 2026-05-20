import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';

import axiosInstance from '../api/axiosInstance';
import { setCredentials } from '../store/authSlice';
import { useTheme } from '../theme/ThemeContext';
import { showToast } from '../services/toast';

export default function LoginScreen({ navigation }) {
  const theme = useTheme();
  const dispatch = useDispatch();
  const styles = makeStyles(theme);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  function validate() {
    if (!email.trim() || !password.trim()) {
      showToast('Email and password are required.');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      showToast('Please enter a valid email address.');
      return false;
    }
    if (password.length < 6) {
      showToast('Password must be at least 6 characters.');
      return false;
    }
    return true;
  }

  async function handleLogin() {
    if (!validate()) return;
    setLoading(true);
    try {
      const { data } = await axiosInstance.post('/auth/login', {
        email: email.trim(),
        password,
      });
      dispatch(setCredentials({ user: data.user, token: data.token }));
    } catch (err) {
      showToast(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Ionicons name="school" size={56} color={theme.colors.primary} />
          <Text style={styles.title}>Campus Life</Text>
          <Text style={styles.subtitle}>Your local events hub</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="you@uni.edu"
            placeholderTextColor={theme.colors.subtext}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.label}>Password</Text>
          <View style={styles.passwordRow}>
            <TextInput
              style={[styles.input, styles.passwordInput]}
              placeholder="Min. 6 characters"
              placeholderTextColor={theme.colors.subtext}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity
              style={styles.eyeBtn}
              onPress={() => setShowPassword((v) => !v)}
            >
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={22}
                color={theme.colors.subtext}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>Log In</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.link}>
              Don't have an account? <Text style={styles.linkBold}>Sign up</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function makeStyles(theme) {
  return StyleSheet.create({
    flex: { flex: 1, backgroundColor: theme.colors.background },
    container: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: 24,
    },
    header: {
      alignItems: 'center',
      marginBottom: 40,
    },
    title: {
      fontSize: 32,
      fontWeight: '800',
      color: theme.colors.text,
      marginTop: 12,
    },
    subtitle: {
      fontSize: 15,
      color: theme.colors.subtext,
      marginTop: 4,
    },
    form: {
      backgroundColor: theme.colors.card,
      borderRadius: 16,
      padding: 24,
      shadowColor: theme.colors.shadow,
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 4,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: 6,
    },
    input: {
      backgroundColor: theme.colors.inputBg,
      borderWidth: 1,
      borderColor: theme.colors.border,
      borderRadius: 10,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontSize: 15,
      color: theme.colors.text,
      marginBottom: 16,
    },
    passwordRow: { position: 'relative', marginBottom: 16 },
    passwordInput: { marginBottom: 0, paddingRight: 46 },
    eyeBtn: {
      position: 'absolute',
      right: 12,
      top: 12,
    },
    btn: {
      backgroundColor: theme.colors.primary,
      borderRadius: 10,
      paddingVertical: 14,
      alignItems: 'center',
      marginTop: 4,
      marginBottom: 16,
    },
    btnDisabled: { opacity: 0.7 },
    btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
    link: {
      textAlign: 'center',
      color: theme.colors.subtext,
      fontSize: 14,
    },
    linkBold: {
      color: theme.colors.primary,
      fontWeight: '700',
    },
  });
}
