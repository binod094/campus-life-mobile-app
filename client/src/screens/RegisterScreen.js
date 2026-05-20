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
import axiosInstance from '../api/axiosInstance';
import { useTheme } from '../theme/ThemeContext';
import { showToast } from '../services/toast';

const YEAR_OPTIONS = ['Year 1', 'Year 2', 'Year 3', 'Year 4', 'Postgrad'];

export default function RegisterScreen({ navigation }) {
  const theme = useTheme();
  const styles = makeStyles(theme);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [universityYear, setUniversityYear] = useState('Year 1');
  const [loading, setLoading] = useState(false);

  function validate() {
    if (!name.trim()) { showToast('Name is required.'); return false; }
    if (!email.trim()) { showToast('Email is required.'); return false; }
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

  async function handleRegister() {
    if (!validate()) return;
    setLoading(true);
    try {
      await axiosInstance.post('/auth/register', {
        name: name.trim(),
        email: email.trim(),
        password,
        university_year: universityYear,
      });
      showToast('Account created! Please log in.', 'success');
      navigation.navigate('Login');
    } catch (err) {
      showToast(err.response?.data?.message || 'Registration failed. Please try again.');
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
        <Text style={styles.title}>Create Account</Text>
        <Text style={styles.subtitle}>Join your campus community</Text>

        <View style={styles.form}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Your name"
            placeholderTextColor={theme.colors.subtext}
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="you@uni.edu"
            placeholderTextColor={theme.colors.subtext}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Min. 6 characters"
            placeholderTextColor={theme.colors.subtext}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Text style={styles.label}>University Year</Text>
          <View style={styles.chips}>
            {YEAR_OPTIONS.map((yr) => (
              <TouchableOpacity
                key={yr}
                style={[styles.chip, universityYear === yr && styles.chipActive]}
                onPress={() => setUniversityYear(yr)}
              >
                <Text style={[styles.chipText, universityYear === yr && styles.chipActiveText]}>
                  {yr}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnDisabled]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>Create Account</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.link}>
              Already have an account? <Text style={styles.linkBold}>Log in</Text>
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
    container: { flexGrow: 1, justifyContent: 'center', padding: 24 },
    title: { fontSize: 28, fontWeight: '800', color: theme.colors.text, marginBottom: 4 },
    subtitle: { fontSize: 15, color: theme.colors.subtext, marginBottom: 24 },
    form: {
      backgroundColor: theme.colors.card,
      borderRadius: 16,
      padding: 24,
      shadowColor: theme.colors.shadow,
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 4,
    },
    label: { fontSize: 14, fontWeight: '600', color: theme.colors.text, marginBottom: 6 },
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
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
    chip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: theme.colors.chip,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    chipActive: { backgroundColor: theme.colors.chipActive, borderColor: theme.colors.chipActive },
    chipText: { fontSize: 13, color: theme.colors.chipText, fontWeight: '500' },
    chipActiveText: { color: theme.colors.chipActiveText },
    btn: {
      backgroundColor: theme.colors.primary,
      borderRadius: 10,
      paddingVertical: 14,
      alignItems: 'center',
      marginBottom: 16,
    },
    btnDisabled: { opacity: 0.7 },
    btnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
    link: { textAlign: 'center', color: theme.colors.subtext, fontSize: 14 },
    linkBold: { color: theme.colors.primary, fontWeight: '700' },
  });
}
