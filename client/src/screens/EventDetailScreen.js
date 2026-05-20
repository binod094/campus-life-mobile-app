import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';

import axiosInstance from '../api/axiosInstance';
import { setSelectedEvent, updateSelectedEventRsvp } from '../store/eventsSlice';
import wsService from '../services/websocket';
import { useTheme } from '../theme/ThemeContext';
import { showToast } from '../services/toast';

const CATEGORY_META = {
  Lecture:     { icon: 'school-outline',  color: '#4F46E5' },
  Club:        { icon: 'people-outline',  color: '#0891B2' },
  'Exam Prep': { icon: 'book-outline',    color: '#D97706' },
};

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-AU', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function initials(name) {
  return name ? name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) : '?';
}

export default function EventDetailScreen({ route, navigation }) {
  const { eventId } = route.params;
  const theme = useTheme();
  const styles = makeStyles(theme);
  const dispatch = useDispatch();

  const event = useSelector((state) => state.events.selectedEvent);
  const [loading, setLoading] = useState(!event || event.id !== eventId);
  const [rsvpLoading, setRsvpLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);

  const fetchEvent = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get(`/events/${eventId}`);
      dispatch(setSelectedEvent(data));
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load event.');
    } finally {
      setLoading(false);
    }
  }, [eventId, dispatch]);

  useEffect(() => {
    fetchEvent();
    wsService.connect(eventId);
    return () => wsService.disconnect();
  }, [eventId]);

  async function handleRsvp() {
    setRsvpLoading(true);
    try {
      const { data } = await axiosInstance.post(`/events/${eventId}/rsvp`);
      dispatch(updateSelectedEventRsvp({ hasRsvp: data.hasRsvp, attendee_count: data.attendee_count }));
    } catch (err) {
      showToast(err.response?.data?.message || 'RSVP failed.');
    } finally {
      setRsvpLoading(false);
    }
  }

  async function handleSave() {
    setSaveLoading(true);
    try {
      await axiosInstance.post(`/events/${eventId}/save`);
      dispatch(setSelectedEvent({ ...event, isSaved: !event.isSaved }));
    } catch (err) {
      showToast(err.response?.data?.message || 'Save failed.');
    } finally {
      setSaveLoading(false);
    }
  }

  if (loading || !event) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const meta = CATEGORY_META[event.category] || { icon: 'calendar-outline', color: theme.colors.primary };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={[styles.hero, { backgroundColor: meta.color }]}>
          <Ionicons name={meta.icon} size={64} color="rgba(255,255,255,0.9)" />
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{event.category}</Text>
          </View>
        </View>

        <View style={styles.body}>
          <Text style={styles.title}>{event.title}</Text>

          {/* Meta Row */}
          <View style={styles.metaCard}>
            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={18} color={theme.colors.primary} />
              <Text style={styles.metaText}>{formatDate(event.date)}</Text>
            </View>
            {event.location ? (
              <View style={styles.metaRow}>
                <Ionicons name="location-outline" size={18} color={theme.colors.primary} />
                <Text style={styles.metaText}>{event.location}</Text>
              </View>
            ) : null}
            <View style={styles.metaRow}>
              <Ionicons name="people-outline" size={18} color={theme.colors.primary} />
              <Text style={styles.metaText}>
                {event.attendee_count ?? 0} attending
              </Text>
            </View>
          </View>

          {/* Description */}
          {event.description ? (
            <>
              <Text style={styles.sectionTitle}>About</Text>
              <Text style={styles.description}>{event.description}</Text>
            </>
          ) : null}

          {/* Attendee Avatars */}
          {event.attendees && event.attendees.length > 0 && (
            <>
              <Text style={styles.sectionTitle}>Attendees</Text>
              <View style={styles.avatarRow}>
                {event.attendees.slice(0, 8).map((a, i) => (
                  <View key={a.id} style={[styles.avatar, { marginLeft: i === 0 ? 0 : -10 }]}>
                    <Text style={styles.avatarText}>{initials(a.name)}</Text>
                  </View>
                ))}
                {event.attendees.length > 8 && (
                  <View style={[styles.avatar, styles.avatarMore, { marginLeft: -10 }]}>
                    <Text style={styles.avatarText}>+{event.attendees.length - 8}</Text>
                  </View>
                )}
              </View>
            </>
          )}

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.rsvpBtn, event.hasRsvp && styles.rsvpBtnActive]}
              onPress={handleRsvp}
              disabled={rsvpLoading}
            >
              {rsvpLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <Ionicons
                    name={event.hasRsvp ? 'checkmark-circle' : 'calendar-outline'}
                    size={20}
                    color="#fff"
                  />
                  <Text style={styles.rsvpBtnText}>
                    {event.hasRsvp ? 'Cancel RSVP' : 'RSVP'}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saveLoading}>
              <Ionicons
                name={event.isSaved ? 'bookmark' : 'bookmark-outline'}
                size={22}
                color={event.isSaved ? theme.colors.primary : theme.colors.subtext}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.commentsBtn}
            onPress={() => navigation.navigate('Comments', { eventId })}
          >
            <Ionicons name="chatbubble-outline" size={18} color={theme.colors.primary} />
            <Text style={styles.commentsBtnText}>View Comments</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function makeStyles(theme) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: theme.colors.background },
    centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    container: { paddingBottom: 40 },
    hero: {
      height: 200,
      alignItems: 'center',
      justifyContent: 'center',
    },
    badge: {
      position: 'absolute',
      bottom: 16,
      right: 16,
      backgroundColor: 'rgba(255,255,255,0.25)',
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 20,
    },
    badgeText: { color: '#fff', fontWeight: '700', fontSize: 12, textTransform: 'uppercase' },
    body: { padding: 20 },
    title: { fontSize: 24, fontWeight: '800', color: theme.colors.text, marginBottom: 16 },
    metaCard: {
      backgroundColor: theme.colors.card,
      borderRadius: 12,
      padding: 16,
      gap: 10,
      marginBottom: 20,
      shadowColor: theme.colors.shadow,
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 2,
    },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    metaText: { fontSize: 14, color: theme.colors.text, flex: 1 },
    sectionTitle: { fontSize: 16, fontWeight: '700', color: theme.colors.text, marginBottom: 8 },
    description: { fontSize: 14, color: theme.colors.subtext, lineHeight: 22, marginBottom: 20 },
    avatarRow: { flexDirection: 'row', marginBottom: 24 },
    avatar: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: theme.colors.background,
    },
    avatarMore: { backgroundColor: theme.colors.subtext },
    avatarText: { color: '#fff', fontSize: 13, fontWeight: '700' },
    actions: { flexDirection: 'row', gap: 12, marginBottom: 14 },
    rsvpBtn: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: theme.colors.primary,
      borderRadius: 12,
      paddingVertical: 14,
    },
    rsvpBtnActive: { backgroundColor: '#10B981' },
    rsvpBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
    saveBtn: {
      width: 50,
      height: 50,
      borderRadius: 12,
      backgroundColor: theme.colors.card,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    commentsBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      borderWidth: 1,
      borderColor: theme.colors.primary,
      borderRadius: 12,
      paddingVertical: 12,
    },
    commentsBtnText: { color: theme.colors.primary, fontWeight: '600', fontSize: 15 },
  });
}
