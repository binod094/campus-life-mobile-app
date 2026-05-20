import React, { useCallback, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

import axiosInstance from '../api/axiosInstance';
import { setSavedEvents } from '../store/savedSlice';
import { setSelectedEvent } from '../store/eventsSlice';
import { useTheme } from '../theme/ThemeContext';
import EventCard from '../components/EventCard';
import { showToast } from '../services/toast';

export default function SavedEventsScreen({ navigation }) {
  const theme = useTheme();
  const styles = makeStyles(theme);
  const dispatch = useDispatch();

  const { savedEvents } = useSelector((state) => state.saved);
  const [loading, setLoading] = React.useState(false);

  const fetchSaved = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axiosInstance.get('/events/saved');
      dispatch(setSavedEvents(data));
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load saved events.');
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    fetchSaved();
  }, [fetchSaved]);

  function handlePress(event) {
    dispatch(setSelectedEvent(event));
    navigation.navigate('EventDetail', { eventId: event.id });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Saved Events</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={savedEvents}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <EventCard event={item} onPress={() => handlePress(item)} theme={theme} />
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🔖</Text>
              <Text style={styles.emptyText}>No saved events yet.</Text>
              <Text style={styles.emptySubtext}>Bookmark events from the Home screen.</Text>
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
      paddingVertical: 16,
    },
    headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff' },
    list: { padding: 16, paddingBottom: 20 },
    emptyContainer: { alignItems: 'center', marginTop: 80 },
    emptyIcon: { fontSize: 48, marginBottom: 12 },
    emptyText: { fontSize: 17, fontWeight: '700', color: theme.colors.text },
    emptySubtext: { fontSize: 14, color: theme.colors.subtext, marginTop: 4 },
  });
}
