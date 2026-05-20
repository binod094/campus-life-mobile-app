import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  StyleSheet,
  Alert,
  Platform,
  SafeAreaView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';

import axiosInstance from '../api/axiosInstance';
import { logout } from '../store/authSlice';
import { toggleDarkMode } from '../store/uiSlice';
import { useTheme } from '../theme/ThemeContext';
import { showToast } from '../services/toast';

function initials(name) {
  return name ? name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) : '?';
}

export default function ProfileScreen({ navigation }) {
  const theme = useTheme();
  const styles = makeStyles(theme);
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);
  const isDarkMode = useSelector((state) => state.ui.isDarkMode);

  const [stats, setStats] = useState({ rsvp_count: 0, saved_count: 0 });

  useEffect(() => {
    async function loadStats() {
      try {
        const { data } = await axiosInstance.get('/users/profile');
        setStats({ rsvp_count: data.rsvp_count, saved_count: data.saved_count });
      } catch {
        showToast('Could not load profile stats.');
      }
    }
    loadStats();
  }, []);

  function handleLogout() {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to log out?')) {
        dispatch(logout());
      }
    } else {
      Alert.alert('Log Out', 'Are you sure you want to log out?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log Out', style: 'destructive', onPress: () => dispatch(logout()) },
      ]);
    }
  }

  const isAdmin = user?.email === 'admin@gmail.com' || user?.role === 'admin';

  const menuItems = [
    { icon: 'calendar-outline',  label: 'My Events',       onPress: () => {} },
    { icon: 'bookmark-outline',  label: 'Saved Events',     onPress: () => navigation.navigate('Saved') },
    { icon: 'notifications-outline', label: 'Notifications', onPress: () => {} },
    { icon: 'settings-outline',  label: 'Settings',         onPress: () => navigation.navigate('Settings') },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials(user?.name)}</Text>
          </View>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <View style={styles.yearBadge}>
            <Text style={styles.yearBadgeText}>{user?.university_year}</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{stats.rsvp_count}</Text>
            <Text style={styles.statLabel}>RSVPs</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statNum}>{stats.rsvp_count}</Text>
            <Text style={styles.statLabel}>Attended</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statNum}>{stats.saved_count}</Text>
            <Text style={styles.statLabel}>Saved</Text>
          </View>
        </View>

        {/* Dark Mode Toggle */}
        <View style={styles.section}>
          <View style={styles.menuItem}>
            <View style={styles.menuLeft}>
              <View style={[styles.menuIcon, { backgroundColor: '#1E1B4B' }]}>
                <Ionicons name={isDarkMode ? 'moon' : 'moon-outline'} size={18} color="#818CF8" />
              </View>
              <Text style={styles.menuLabel}>Dark Mode</Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={() => dispatch(toggleDarkMode())}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              thumbColor="#fff"
            />
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.section}>
          {menuItems.map((item) => (
            <TouchableOpacity key={item.label} style={styles.menuItem} onPress={item.onPress}>
              <View style={styles.menuLeft}>
                <View style={[styles.menuIcon, { backgroundColor: theme.colors.primaryLight }]}>
                  <Ionicons name={item.icon} size={18} color={theme.colors.primary} />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.colors.subtext} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Admin Panel — visible only to admin@gmail.com */}
        {isAdmin && (
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.menuItem}
              onPress={() => navigation.navigate('AdminPanel')}
            >
              <View style={styles.menuLeft}>
                <View style={[styles.menuIcon, { backgroundColor: '#EEF2FF' }]}>
                  <Ionicons name="shield-checkmark-outline" size={18} color={theme.colors.primary} />
                </View>
                <View>
                  <Text style={styles.menuLabel}>Admin Panel</Text>
                  <Text style={styles.menuSub}>Manage events</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.colors.subtext} />
            </TouchableOpacity>
          </View>
        )}

        {/* Log Out */}
        <View style={styles.section}>
          <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
            <View style={styles.menuLeft}>
              <View style={[styles.menuIcon, { backgroundColor: '#FEF2F2' }]}>
                <Ionicons name="log-out-outline" size={18} color={theme.colors.danger} />
              </View>
              <Text style={[styles.menuLabel, { color: theme.colors.danger }]}>Log Out</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function makeStyles(theme) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: theme.colors.background },
    header: {
      backgroundColor: theme.colors.primary,
      paddingHorizontal: 20,
      paddingVertical: 16,
    },
    headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff' },
    avatarSection: { alignItems: 'center', paddingVertical: 28 },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },
    avatarText: { color: '#fff', fontSize: 28, fontWeight: '800' },
    name: { fontSize: 22, fontWeight: '800', color: theme.colors.text },
    email: { fontSize: 14, color: theme.colors.subtext, marginTop: 2 },
    yearBadge: {
      marginTop: 8,
      paddingHorizontal: 14,
      paddingVertical: 4,
      backgroundColor: theme.colors.primaryLight,
      borderRadius: 20,
    },
    yearBadgeText: { color: theme.colors.primary, fontWeight: '600', fontSize: 13 },
    statsRow: {
      flexDirection: 'row',
      backgroundColor: theme.colors.card,
      marginHorizontal: 16,
      borderRadius: 14,
      padding: 16,
      marginBottom: 16,
      shadowColor: theme.colors.shadow,
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 2,
    },
    stat: { flex: 1, alignItems: 'center' },
    statNum: { fontSize: 22, fontWeight: '800', color: theme.colors.primary },
    statLabel: { fontSize: 12, color: theme.colors.subtext, marginTop: 2 },
    statDivider: { width: 1, backgroundColor: theme.colors.border },
    section: {
      backgroundColor: theme.colors.card,
      marginHorizontal: 16,
      borderRadius: 14,
      marginBottom: 12,
      overflow: 'hidden',
      shadowColor: theme.colors.shadow,
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 2,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    menuLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    menuIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    menuLabel: { fontSize: 15, color: theme.colors.text, fontWeight: '500' },
    menuSub: { fontSize: 11, color: theme.colors.subtext, marginTop: 1 },
  });
}
