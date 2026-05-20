import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';

import axiosInstance from '../api/axiosInstance';
import { setEvents, setSelectedEvent, setLoading } from '../store/eventsSlice';
import { useTheme } from '../theme/ThemeContext';
import EventCard from '../components/EventCard';
import { showToast } from '../services/toast';

const CATEGORIES = ['All', 'Lecture', 'Club', 'Exam Prep'];

const CATEGORY_ICONS = {
  Lecture: 'school-outline',
  Club: 'people-outline',
  'Exam Prep': 'book-outline',
};

export default function HomeScreen({ navigation }) {
  const theme = useTheme();
  const dispatch = useDispatch();
  const styles = makeStyles(theme);

  const { events, loading } = useSelector((state) => state.events);
  const user = useSelector((state) => state.auth.user);

  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const fetchEvents = useCallback(async () => {
    dispatch(setLoading(true));
    try {
      const params = activeCategory !== 'All' ? { category: activeCategory } : {};
      const { data } = await axiosInstance.get('/events', { params });
      dispatch(setEvents(data));
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load events.');
    } finally {
      dispatch(setLoading(false));
    }
  }, [activeCategory, dispatch]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const filtered = events.filter((e) =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    e.location?.toLowerCase().includes(search.toLowerCase())
  );

  function handleEventPress(event) {
    dispatch(setSelectedEvent(event));
    navigation.navigate('EventDetail', { eventId: event.id });
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.name?.split(' ')[0]} 👋</Text>
          <Text style={styles.headerSub}>Discover what's on campus</Text>
        </View>
        <Ionicons name="notifications-outline" size={26} color={theme.colors.headerText} />
      </View>

      {/* Search */}
      <View style={styles.searchRow}>
        <Ionicons name="search-outline" size={18} color={theme.colors.subtext} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search events..."
          placeholderTextColor={theme.colors.subtext}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={theme.colors.subtext} />
          </TouchableOpacity>
        )}
      </View>

      {/* Category Chips */}
      <View style={styles.chips}>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.chip, activeCategory === cat && styles.chipActive]}
            onPress={() => setActiveCategory(cat)}
          >
            {cat !== 'All' && (
              <Ionicons
                name={CATEGORY_ICONS[cat]}
                size={13}
                color={activeCategory === cat ? theme.colors.chipActiveText : theme.colors.chipText}
                style={{ marginRight: 4 }}
              />
            )}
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
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <EventCard event={item} onPress={() => handleEventPress(item)} theme={theme} />
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>No events found.</Text>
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
      paddingBottom: 24,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    },
    greeting: { fontSize: 22, fontWeight: '800', color: '#fff' },
    headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
    searchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.card,
      marginHorizontal: 16,
      marginTop: -18,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 10,
      shadowColor: theme.colors.shadow,
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 4,
    },
    searchIcon: { marginRight: 8 },
    searchInput: { flex: 1, fontSize: 15, color: theme.colors.text },
    chips: {
      flexDirection: 'row',
      paddingHorizontal: 16,
      paddingVertical: 14,
      gap: 8,
    },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: theme.colors.chip,
    },
    chipActive: { backgroundColor: theme.colors.chipActive },
    chipText: { fontSize: 13, color: theme.colors.chipText, fontWeight: '500' },
    chipActiveText: { color: theme.colors.chipActiveText },
    list: { paddingHorizontal: 16, paddingBottom: 20 },
    empty: { textAlign: 'center', color: theme.colors.subtext, marginTop: 40, fontSize: 15 },
  });
}
