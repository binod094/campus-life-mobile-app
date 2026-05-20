import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import axiosInstance from '../api/axiosInstance';
import { useTheme } from '../theme/ThemeContext';
import { showToast } from '../services/toast';

const CATEGORIES = ['Lecture', 'Club', 'Exam Prep'];

const CATEGORY_META = {
  Lecture:     { icon: 'school-outline',  color: '#4F46E5' },
  Club:        { icon: 'people-outline',  color: '#0891B2' },
  'Exam Prep': { icon: 'book-outline',    color: '#D97706' },
};

// Converts ISO / datetime-local string to MySQL DATETIME string
function toMySQLDate(value) {
  if (!value) return null;
  return value.replace('T', ' ').slice(0, 19);
}

// Converts MySQL DATETIME to datetime-local input format (YYYY-MM-DDTHH:MM)
function toInputDate(value) {
  if (!value) return '';
  return String(value).slice(0, 16).replace(' ', 'T');
}

function DateTimeInput({ value, onChange, theme, styles }) {
  if (Platform.OS === 'web') {
    return (
      <input
        type="datetime-local"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          width: '100%',
          padding: '12px 14px',
          fontSize: 15,
          borderRadius: 10,
          border: `1px solid ${theme.colors.border}`,
          backgroundColor: theme.colors.inputBg,
          color: theme.colors.text,
          boxSizing: 'border-box',
          marginBottom: 16,
          outline: 'none',
        }}
      />
    );
  }
  return (
    <TextInput
      style={styles.input}
      placeholder="2025-12-31T18:00"
      placeholderTextColor={theme.colors.subtext}
      value={value}
      onChangeText={onChange}
    />
  );
}

export default function AdminEventFormScreen({ route, navigation }) {
  const { event } = route.params;
  const isEdit = !!event;
  const theme = useTheme();
  const styles = makeStyles(theme);

  const [title, setTitle] = useState(event?.title ?? '');
  const [category, setCategory] = useState(event?.category ?? 'Lecture');
  const [description, setDescription] = useState(event?.description ?? '');
  const [date, setDate] = useState(toInputDate(event?.date));
  const [location, setLocation] = useState(event?.location ?? '');
  const [loading, setLoading] = useState(false);

  function validate() {
    if (!title.trim()) { showToast('Title is required.'); return false; }
    if (!date) { showToast('Date is required.'); return false; }
    return true;
  }

  async function handleSubmit() {
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        title: title.trim(),
        category,
        description: description.trim() || null,
        date: toMySQLDate(date),
        location: location.trim() || null,
      };

      if (isEdit) {
        await axiosInstance.put(`/admin/events/${event.id}`, payload);
        showToast('Event updated successfully.', 'success');
      } else {
        await axiosInstance.post('/admin/events', payload);
        showToast('Event created successfully.', 'success');
      }
      navigation.goBack();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save event.');
    } finally {
      setLoading(false);
    }
  }

  const selectedMeta = CATEGORY_META[category];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Icon preview */}
        <View style={[styles.iconPreview, { backgroundColor: selectedMeta.color }]}>
          <Ionicons name={selectedMeta.icon} size={52} color="rgba(255,255,255,0.9)" />
          <Text style={styles.iconLabel}>{isEdit ? 'Edit Event' : 'New Event'}</Text>
        </View>

        <View style={styles.form}>
          {/* Title */}
          <Text style={styles.label}>Event Title *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. AI in Medicine Guest Lecture"
            placeholderTextColor={theme.colors.subtext}
            value={title}
            onChangeText={setTitle}
          />

          {/* Category */}
          <Text style={styles.label}>Category *</Text>
          <View style={styles.catRow}>
            {CATEGORIES.map((cat) => {
              const meta = CATEGORY_META[cat];
              const active = category === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.catChip,
                    active && { backgroundColor: meta.color, borderColor: meta.color },
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Ionicons
                    name={meta.icon}
                    size={15}
                    color={active ? '#fff' : theme.colors.subtext}
                  />
                  <Text style={[styles.catChipText, active && styles.catChipTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Date */}
          <Text style={styles.label}>Date & Time *</Text>
          <DateTimeInput
            value={date}
            onChange={setDate}
            theme={theme}
            styles={styles}
          />

          {/* Location */}
          <Text style={styles.label}>Location</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Hall B, Engineering Building"
            placeholderTextColor={theme.colors.subtext}
            value={location}
            onChangeText={setLocation}
          />

          {/* Description */}
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            placeholder="Describe the event..."
            placeholderTextColor={theme.colors.subtext}
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />

          {/* Buttons */}
          <TouchableOpacity
            style={[styles.submitBtn, { backgroundColor: selectedMeta.color }, loading && styles.btnDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Ionicons name={isEdit ? 'checkmark-circle-outline' : 'add-circle-outline'} size={20} color="#fff" />
                <Text style={styles.submitBtnText}>
                  {isEdit ? 'Save Changes' : 'Create Event'}
                </Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function makeStyles(theme) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: theme.colors.background },
    container: { paddingBottom: 40 },
    iconPreview: {
      height: 160,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    iconLabel: { color: 'rgba(255,255,255,0.9)', fontSize: 16, fontWeight: '700' },
    form: { padding: 20 },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: theme.colors.text,
      marginBottom: 8,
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
    textarea: { height: 110, marginBottom: 20 },
    catRow: { flexDirection: 'row', gap: 10, marginBottom: 20, flexWrap: 'wrap' },
    catChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.chip,
    },
    catChipText: { fontSize: 13, fontWeight: '600', color: theme.colors.subtext },
    catChipTextActive: { color: '#fff' },
    submitBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      borderRadius: 12,
      paddingVertical: 15,
      marginBottom: 12,
    },
    btnDisabled: { opacity: 0.7 },
    submitBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
    cancelBtn: {
      alignItems: 'center',
      paddingVertical: 12,
    },
    cancelBtnText: { color: theme.colors.subtext, fontSize: 15, fontWeight: '500' },
  });
}
