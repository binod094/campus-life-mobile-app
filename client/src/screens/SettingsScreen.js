import React from 'react';
import {
  View,
  Text,
  Switch,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';

import { toggleDarkMode } from '../store/uiSlice';
import { useTheme } from '../theme/ThemeContext';

export default function SettingsScreen() {
  const theme = useTheme();
  const styles = makeStyles(theme);
  const dispatch = useDispatch();

  const isDarkMode = useSelector((state) => state.ui.isDarkMode);
  const user = useSelector((state) => state.auth.user);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Appearance */}
        <Text style={styles.sectionTitle}>Appearance</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <View style={[styles.iconBox, { backgroundColor: '#1E1B4B' }]}>
                <Ionicons name={isDarkMode ? 'moon' : 'moon-outline'} size={18} color="#818CF8" />
              </View>
              <View>
                <Text style={styles.rowLabel}>Dark Mode</Text>
                <Text style={styles.rowSub}>Adjust app appearance</Text>
              </View>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={() => dispatch(toggleDarkMode())}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* Account Info */}
        <Text style={styles.sectionTitle}>Account</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Name</Text>
            <Text style={styles.infoValue}>{user?.name}</Text>
          </View>
          <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue} numberOfLines={1}>{user?.email}</Text>
          </View>
        </View>

        {/* App Info */}
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>App</Text>
            <Text style={styles.infoValue}>Campus Life</Text>
          </View>
          <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
            <Text style={styles.infoLabel}>Version</Text>
            <Text style={styles.infoValue}>1.0.0</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function makeStyles(theme) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: theme.colors.background },
    sectionTitle: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.colors.subtext,
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      marginTop: 24,
      marginBottom: 8,
      marginHorizontal: 16,
    },
    card: {
      backgroundColor: theme.colors.card,
      marginHorizontal: 16,
      borderRadius: 14,
      overflow: 'hidden',
      shadowColor: theme.colors.shadow,
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 2,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 16,
    },
    rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    iconBox: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rowLabel: { fontSize: 15, color: theme.colors.text, fontWeight: '500' },
    rowSub: { fontSize: 12, color: theme.colors.subtext, marginTop: 2 },
    infoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    infoLabel: { fontSize: 14, color: theme.colors.subtext },
    infoValue: { fontSize: 14, color: theme.colors.text, fontWeight: '500', maxWidth: '60%' },
  });
}
