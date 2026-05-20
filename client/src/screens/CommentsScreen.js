import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';

import axiosInstance from '../api/axiosInstance';
import { setComments, clearComments } from '../store/commentsSlice';
import wsService from '../services/websocket';
import { useTheme } from '../theme/ThemeContext';
import { showToast } from '../services/toast';

function initials(name) {
  return name ? name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) : '?';
}

function formatTime(dateStr) {
  return new Date(dateStr).toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit' });
}

export default function CommentsScreen({ route }) {
  const { eventId } = route.params;
  const theme = useTheme();
  const styles = makeStyles(theme);
  const dispatch = useDispatch();

  const { comments, loading } = useSelector((state) => state.comments);
  const currentUser = useSelector((state) => state.auth.user);
  const flatListRef = useRef(null);

  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await axiosInstance.get(`/events/${eventId}/comments`);
        dispatch(setComments(data));
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to load comments.');
      }
    }
    load();
    wsService.connect(eventId);
    return () => {
      wsService.disconnect();
      dispatch(clearComments());
    };
  }, [eventId]);

  useEffect(() => {
    if (comments.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [comments.length]);

  async function handleSend() {
    if (!text.trim()) return;
    setSending(true);
    try {
      await axiosInstance.post(`/events/${eventId}/comments`, { text: text.trim() });
      setText('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to send comment.');
    } finally {
      setSending(false);
    }
  }

  function renderComment({ item }) {
    const isMe = item.user_id === currentUser?.id;
    return (
      <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
        {!isMe && (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials(item.user_name)}</Text>
          </View>
        )}
        <View style={[styles.msgBox, isMe ? styles.msgBoxMe : styles.msgBoxThem]}>
          {!isMe && <Text style={styles.msgAuthor}>{item.user_name}</Text>}
          <Text style={[styles.msgText, isMe && styles.msgTextMe]}>{item.text}</Text>
          <Text style={[styles.msgTime, isMe && styles.msgTimeMe]}>{formatTime(item.created_at)}</Text>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={90}
      >
        {loading ? (
          <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            ref={flatListRef}
            data={comments}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.list}
            renderItem={renderComment}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <Text style={styles.empty}>No comments yet. Be the first to say something!</Text>
            }
          />
        )}

        {/* Input Bar */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Add a comment..."
            placeholderTextColor={theme.colors.subtext}
            value={text}
            onChangeText={setText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!text.trim() || sending) && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!text.trim() || sending}
          >
            {sending ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Ionicons name="send" size={18} color="#fff" />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function makeStyles(theme) {
  return StyleSheet.create({
    safe: { flex: 1, backgroundColor: theme.colors.background },
    flex: { flex: 1 },
    list: { padding: 16, paddingBottom: 8 },
    empty: {
      textAlign: 'center',
      color: theme.colors.subtext,
      marginTop: 60,
      fontSize: 14,
      paddingHorizontal: 32,
    },
    bubble: {
      flexDirection: 'row',
      marginBottom: 12,
      alignItems: 'flex-end',
    },
    bubbleMe: { justifyContent: 'flex-end' },
    bubbleThem: { justifyContent: 'flex-start' },
    avatar: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 8,
    },
    avatarText: { color: '#fff', fontSize: 12, fontWeight: '700' },
    msgBox: {
      maxWidth: '72%',
      borderRadius: 16,
      padding: 10,
    },
    msgBoxMe: {
      backgroundColor: theme.colors.primary,
      borderBottomRightRadius: 4,
    },
    msgBoxThem: {
      backgroundColor: theme.colors.card,
      borderBottomLeftRadius: 4,
      shadowColor: theme.colors.shadow,
      shadowOpacity: 0.06,
      shadowRadius: 4,
      elevation: 2,
    },
    msgAuthor: { fontSize: 11, fontWeight: '700', color: theme.colors.primary, marginBottom: 3 },
    msgText: { fontSize: 14, color: theme.colors.text },
    msgTextMe: { color: '#fff' },
    msgTime: { fontSize: 10, color: theme.colors.subtext, marginTop: 4, alignSelf: 'flex-end' },
    msgTimeMe: { color: 'rgba(255,255,255,0.7)' },
    inputBar: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      padding: 12,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
      backgroundColor: theme.colors.surface,
      gap: 10,
    },
    input: {
      flex: 1,
      backgroundColor: theme.colors.inputBg,
      borderRadius: 20,
      paddingHorizontal: 16,
      paddingVertical: 10,
      fontSize: 14,
      color: theme.colors.text,
      maxHeight: 100,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    sendBtn: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: theme.colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sendBtnDisabled: { opacity: 0.5 },
  });
}
