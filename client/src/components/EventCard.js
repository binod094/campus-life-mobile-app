import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const CATEGORY_META = {
  Lecture:    { icon: 'school-outline',  color: '#4F46E5' },
  Club:       { icon: 'people-outline',  color: '#0891B2' },
  'Exam Prep':{ icon: 'book-outline',    color: '#D97706' },
};

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

export default function EventCard({ event, onPress, theme }) {
  const styles = makeStyles(theme);
  const meta = CATEGORY_META[event.category] || { icon: 'calendar-outline', color: theme.colors.primary };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={[styles.iconBox, { backgroundColor: meta.color + '18' }]}>
        <Ionicons name={meta.icon} size={28} color={meta.color} />
      </View>
      <View style={styles.info}>
        <View style={[styles.badge, { backgroundColor: meta.color + '18' }]}>
          <Text style={[styles.badgeText, { color: meta.color }]}>{event.category}</Text>
        </View>
        <Text style={styles.title} numberOfLines={2}>{event.title}</Text>
        <View style={styles.row}>
          <Ionicons name="calendar-outline" size={13} color={theme.colors.subtext} />
          <Text style={styles.meta}>{formatDate(event.date)}</Text>
        </View>
        {event.location ? (
          <View style={styles.row}>
            <Ionicons name="location-outline" size={13} color={theme.colors.subtext} />
            <Text style={styles.meta} numberOfLines={1}>{event.location}</Text>
          </View>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={20} color={theme.colors.subtext} />
    </TouchableOpacity>
  );
}

function makeStyles(theme) {
  return StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.colors.card,
      borderRadius: 14,
      padding: 14,
      marginBottom: 12,
      shadowColor: theme.colors.shadow,
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 2,
    },
    iconBox: {
      width: 52,
      height: 52,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 14,
    },
    info: { flex: 1 },
    badge: {
      alignSelf: 'flex-start',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 6,
      marginBottom: 4,
    },
    badgeText: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
    title: { fontSize: 15, fontWeight: '700', color: theme.colors.text, marginBottom: 4 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
    meta: { fontSize: 12, color: theme.colors.subtext },
  });
}
