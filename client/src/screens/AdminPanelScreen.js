import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import axiosInstance from '../api/axiosInstance';
import { useTheme } from '../theme/ThemeContext';
import { showToast } from '../services/toast';

const CATEGORIES = ['All', 'Lecture', 'Club', 'Exam Prep'];

const CATEGORY_META = {
  Lecture:     { icon: 'school-outline',  color: '#4F46E5' },
  Club:        { icon: 'people-outline',  color: '#0891B2' },
  'Exam Prep': { icon: 'book-outline',    color: '#D97706' },
};

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-AU', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
}

export default function AdminPanelScreen({ navigation }) {
  const theme = useTheme();
  const styles = makeStyles(theme);

  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = activeCategory !== 'All' ? { category: activeCategory } : {};
      const [eventsRes, statsRes] = await Promise.all([
        axiosInstance.get('/admin/events', { params }),
        axiosInstance.get('/admin/stats'),
      ]);
      setEvents(eventsRes.data);
      setStats(statsRes.data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, [activeCategory]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Re-fetch when returning from form screen
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchData);
    return unsubscribe;
  }, [navigation, fetchData]);

  function confirmDelete(event) {
    if (Platform.OS === 'web') {
      if (window.confirm(`Delete "${event.title}"? This cannot be undone.`)) {
        handleDelete(event.id);
      }
    } else {
      Alert.alert('Delete Event', `Delete "${event.title}"? This cannot be undone.`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => handleDelete(event.id) },
      ]);
    }
  }

  async function handleDelete(id) {
    try {
      await axiosInstance.delete(`/admin/events/${id}`);
      showToast('Event deleted.', 'success');
      setEvents((prev) => prev.filter((e) => e.id !== id));
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete event.');
    }
  }

  function getCategoryCount(cat) {
    if (!stats) return 0;
    const found = stats.byCategory?.find((c) => c.category === cat);
    return found ? found.count : 0;
  }

  function renderEvent({ item }) {
    const meta = CATEGORY_META[item.category] || { icon: 'calendar-outline', color: theme.colors.primary };
    return (
      <View style={styles.eventRow}>
        <View style={[styles.eventIcon, { backgroundColor: meta.color + '18' }]}>
          <Ionicons name={meta.icon} size={22} color={meta.color} />
        </View>
        <View style={styles.eventInfo}>
          <View style={[styles.badge, { backgroundColor: meta.color + '18' }]}>
            <Text style={[styles.badgeText, { color: meta.color }]}>{item.category}</Text>
          </View>
          <Text style={styles.eventTitle} numberOfLines={1}>{item.title}</Text>
          <View style={styles.metaRow}>
            <Ionicons name="calendar-outline" size={12} color={theme.colors.subtext} />
            <Text style={styles.metaText}>{formatDate(item.date)}</Text>
            <Ionicons name="people-outline" size={12} color={theme.colors.subtext} style={{ marginLeft: 8 }} />
            <Text style={styles.metaText}>{item.attendee_count ?? 0}</Text>
          </View>
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: theme.colors.primaryLight }]}
            onPress={() => navigation.navigate('AdminEventForm', { event: item })}
          >
            <Ionicons name="pencil-outline" size={16} color={theme.colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, { backgroundColor: '#FEF2F2' }]}
            onPress={() => confirmDelete(item)}
          >
            <Ionicons name="trash-outline" size={16} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Admin Panel</Text>
          <Text style={styles.headerSub}>Manage campus events</Text>
        </View>
        <TouchableOpacity
          style={styles.createBtn}
          onPress={() => navigation.navigate('AdminEventForm', { event: null })}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.createBtnText}>New Event</Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      {stats && (
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{stats.total ?? 0}</Text>
            <Text style={styles.statLabel}>Events</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNum, { color: '#4F46E5' }]}>{getCategoryCount('Lecture')}</Text>
            <Text style={styles.statLabel}>Lectures</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNum, { color: '#0891B2' }]}>{getCategoryCount('Club')}</Text>
            <Text style={styles.statLabel}>Clubs</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNum, { color: '#D97706' }]}>{getCategoryCount('Exam Prep')}</Text>
            <Text style={styles.statLabel}>Exam Prep</Text>
          </View>
        </View>
      )}

      {/* Category Filter */}
      <View style={styles.chips}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.chip, activeCategory === cat && styles.chipActive]}
            onPress={() => setActiveCategory(cat)}
          >
            <Text style={[styles.chipText, activeCategory === cat && styles.chipActiveText]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Event List */}
      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={events}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={renderEvent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="calendar-outline" size={48} color={theme.colors.border} />
              <Text style={styles.emptyText}>No events found.</Text>
              <TouchableOpacity
                style={styles.emptyBtn}
                onPress={() => navigation.navigate('AdminEventForm', { event: null })}
              >
                <Text style={styles.emptyBtnText}>Create your first event</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

function makeStyles(theme) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: theme.colors.background },
    header: {
      backgroundColor: theme.colors.primary,
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 20,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff' },
    headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
    createBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: 'rgba(255,255,255,0.2)',
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
    },
    createBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
    statsRow: {
      flexDirection: 'row',
      paddingHorizontal: 16,
      paddingVertical: 12,
      gap: 10,
    },
    statCard: {
      flex: 1,
      backgroundColor: theme.colors.card,
      borderRadius: 12,
      padding: 12,
      alignItems: 'center',
      shadowColor: theme.colors.shadow,
      shadowOpacity: 0.06,
      shadowRadius: 6,
      elevation: 2,
    },
    statNum: { fontSize: 20, fontWeight: '800', color: theme.colors.text },
    statLabel: { fontSize: 11, color: theme.colors.subtext, marginTop: 2 },
    chips: {
      flexDirection: 'row',
      paddingHorizontal: 16,
      paddingBottom: 12,
      gap: 8,
    },
    chip: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 20,
      backgroundColor: theme.colors.chip,
    },
    chipActive: { backgroundColor: theme.colors.chipActive },
    chipText: { fontSize: 13, color: theme.colors.chipText, fontWeight: '500' },
    chipActiveText: { color: theme.colors.chipActiveText },
    list: { paddingHorizontal: 16, paddingBottom: 20 },
    eventRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.card,
      borderRadius: 14,
      padding: 14,
      marginBottom: 10,
      shadowColor: theme.colors.shadow,
      shadowOpacity: 0.05,
      shadowRadius: 6,
      elevation: 2,
    },
    eventIcon: {
      width: 44,
      height: 44,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    eventInfo: { flex: 1 },
    badge: {
      alignSelf: 'flex-start',
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 5,
      marginBottom: 4,
    },
    badgeText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.4 },
    eventTitle: { fontSize: 14, fontWeight: '700', color: theme.colors.text, marginBottom: 4 },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    metaText: { fontSize: 12, color: theme.colors.subtext },
    actions: { flexDirection: 'row', gap: 8 },
    actionBtn: {
      width: 34,
      height: 34,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyContainer: { alignItems: 'center', marginTop: 60, gap: 12 },
    emptyText: { fontSize: 15, color: theme.colors.subtext },
    emptyBtn: {
      backgroundColor: theme.colors.primary,
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: 20,
    },
    emptyBtnText: { color: '#fff', fontWeight: '700' },
  });
}
