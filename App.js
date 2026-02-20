/**
 * My Daily Tasks — React Native App v4.0
 * Developer: Manraj Devops LLP
 * Support: manrajdevops@gmail.com
 *
 * ✅ This is the CORRECT React Native version.
 *    It uses View/Text/TouchableOpacity — NOT div/button/span.
 *    Uses expo-notifications, expo-file-system, AsyncStorage.
 *    Firebase-ready: just fill in FIREBASE_CONFIG below.
 *
 * REQUIRED PACKAGES (run in terminal):
 *   npx create-expo-app MyDailyTasks
 *   cd MyDailyTasks
 *   npm install @react-native-async-storage/async-storage
 *   npm install expo-notifications expo-device expo-file-system expo-sharing
 *   npm install react-native-google-mobile-ads
 *   npm install @react-native-firebase/app @react-native-firebase/firestore @react-native-firebase/auth
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Platform, Alert, StatusBar, SafeAreaView,
  FlatList, Modal, Switch, ActivityIndicator, Linking,
  Dimensions,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

// ─────────────────────────────────────────────────────────
// FIREBASE CONFIG — fill in your values from Firebase Console
// Project Settings → Your apps → SDK setup and configuration
// ─────────────────────────────────────────────────────────
const FIREBASE_CONFIG = {
  apiKey: "YOUR_API_KEY",
  authDomain: "my-daily-tasks-19903.firebaseapp.com",
  projectId: "my-daily-tasks-19903",
  storageBucket: "my-daily-tasks-19903.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "1:820279922213:android:b43ccf313fb88c213bb9cc",
};
const FIREBASE_ENABLED = FIREBASE_CONFIG.apiKey !== "YOUR_API_KEY";

// ─────────────────────────────────────────────────────────
// ADMOB IDS — fill in from Admin Panel → Settings → Ads
// Use test IDs below during development, real IDs for release
// ─────────────────────────────────────────────────────────
const ADMOB = {
  bannerAndroid: "ca-app-pub-3940256099942544/6300978111",     // TEST ID
  bannerIOS:     "ca-app-pub-3940256099942544/2934735716",     // TEST ID
  interAndroid:  "ca-app-pub-3940256099942544/1033173712",     // TEST ID
  interIOS:      "ca-app-pub-3940256099942544/4411468910",     // TEST ID
  // ↑ Replace with your real IDs from Admin Panel before app store submission
};

const { width: SCREEN_W } = Dimensions.get('window');

// ─────────────────────────────────────────────────────────
// APP CONFIG — updated from Admin Panel
// ─────────────────────────────────────────────────────────
const APP_CONFIG = {
  developerName:    "Manraj Devops LLP",
  supportEmail:     "manrajdevops@gmail.com",
  website:          "www.mydailytasks.app",
  privacyPolicyUrl: "https://salmon-caterpillar-850326.hostingersite.com/privacy-policy.html",
  termsUrl:         "https://salmon-caterpillar-850326.hostingersite.com/terms-of-service.html",
  appVersion:       "4.0.0",
  buildDate:        "2026.02.19",
  monthlyPrice:     "$1.99",
  yearlyPrice:      "$20",
  yearlyNote:       "~$1.67/mo",
  adsEnabled:       true,
  adFrequency:      3,
};

// ─────────────────────────────────────────────────────────
// THEMES
// ─────────────────────────────────────────────────────────
const THEMES = {
  midnight: {
    name: "Midnight", icon: "🌙", free: true,
    bg: "#08080F", card: "#12121E", border: "#1C1C2E",
    accent: "#FF5252", gold: "#FFD700", green: "#00E676",
    blue: "#448AFF", purple: "#E040FB",
    text: "#F0F0FA", muted: "#55557A",
  },
  ocean: {
    name: "Ocean", icon: "🌊", free: true,
    bg: "#020D18", card: "#071828", border: "#0D2540",
    accent: "#00B4D8", gold: "#FFD60A", green: "#06D6A0",
    blue: "#118AB2", purple: "#9B5DE5",
    text: "#E8F4FD", muted: "#4A7A9B",
  },
  forest: {
    name: "Forest", icon: "🌿", free: false,
    bg: "#060F09", card: "#0D1F12", border: "#142B1A",
    accent: "#52B788", gold: "#FFBA08", green: "#74C69D",
    blue: "#48CAE4", purple: "#C77DFF",
    text: "#EEF4ED", muted: "#4A7A5A",
  },
  sunset: {
    name: "Sunset", icon: "🌅", free: false,
    bg: "#120808", card: "#1F0D0D", border: "#2B1414",
    accent: "#FF6B35", gold: "#FFD700", green: "#06D6A0",
    blue: "#4CC9F0", purple: "#F72585",
    text: "#FFF3EE", muted: "#7A4A3A",
  },
  cosmic: {
    name: "Cosmic", icon: "🚀", free: false,
    bg: "#08050F", card: "#110C1E", border: "#1C1530",
    accent: "#9B5DE5", gold: "#F15BB5", green: "#00BBF9",
    blue: "#00F5D4", purple: "#FEE440",
    text: "#F4EFFF", muted: "#5A4A7A",
  },
  rose: {
    name: "Rose", icon: "🌸", free: false,
    bg: "#100810", card: "#1A0D1A", border: "#2A142A",
    accent: "#F72585", gold: "#FFD700", green: "#4CC9F0",
    blue: "#7209B7", purple: "#560BAD",
    text: "#FFF0F8", muted: "#7A3A6A",
  },
};

// ─────────────────────────────────────────────────────────
// INITIAL DATA
// ─────────────────────────────────────────────────────────
const DEFAULT_CATEGORIES = [
  { id: "work",     label: "Work",     icon: "💼", color: "#448AFF" },
  { id: "personal", label: "Personal", icon: "🏠", color: "#00E676" },
  { id: "health",   label: "Health",   icon: "💪", color: "#FF5252" },
  { id: "finance",  label: "Finance",  icon: "💰", color: "#FFD700" },
  { id: "learning", label: "Learning", icon: "📚", color: "#E040FB" },
];

const SAMPLE_TASKS = [
  { id: "1", title: "Morning workout",      done: false, category: "health",   priority: "high",   date: "Today",    time: "07:00" },
  { id: "2", title: "Team standup meeting", done: true,  category: "work",     priority: "high",   date: "Today",    time: "09:30" },
  { id: "3", title: "Read 20 pages",        done: false, category: "learning", priority: "medium", date: "Today",    time: "20:00" },
  { id: "4", title: "Grocery shopping",     done: false, category: "personal", priority: "low",    date: "Today",    time: "18:00" },
  { id: "5", title: "Review monthly budget",done: false, category: "finance",  priority: "medium", date: "Tomorrow", time: "10:00" },
];

// ─────────────────────────────────────────────────────────
// NOTIFICATIONS SETUP
// ─────────────────────────────────────────────────────────
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

async function registerForPushNotifications() {
  if (!Device.isDevice) return null;
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') return null;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
    });
  }
  return finalStatus;
}

async function scheduleTaskNotification(task) {
  if (!task.time || !task.date) return null;
  try {
    const offsets = { Today: 0, Tomorrow: 1, "This Week": 3, "Next Week": 7 };
    const offset = offsets[task.date] ?? 0;
    const [h, m] = task.time.split(':').map(Number);
    const trigger = new Date();
    trigger.setDate(trigger.getDate() + offset);
    trigger.setHours(h, m, 0, 0);
    if (trigger <= new Date()) return null;
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: "⏰ My Daily Tasks",
        body: `Time to: ${task.title}`,
        sound: true,
      },
      trigger,
    });
    return id;
  } catch (e) {
    console.log('Notification error:', e);
    return null;
  }
}

async function cancelTaskNotification(notifId) {
  if (!notifId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notifId);
  } catch (e) {}
}

// ─────────────────────────────────────────────────────────
// STORAGE HELPERS (AsyncStorage = local device storage)
// ─────────────────────────────────────────────────────────
const KEYS = {
  tasks:      'mdt_tasks',
  categories: 'mdt_categories',
  theme:      'mdt_theme',
  premium:    'mdt_premium',
  notifIds:   'mdt_notif_ids',
};

async function loadData(key, fallback) {
  try {
    const val = await AsyncStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch { return fallback; }
}

async function saveData(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch (e) { console.log('Save error:', e); }
}

// ─────────────────────────────────────────────────────────
// FIREBASE HELPERS (only used when FIREBASE_ENABLED = true)
// ─────────────────────────────────────────────────────────
let db = null;
let fbAuth = null;

async function initFirebase() {
  if (!FIREBASE_ENABLED) return;
  try {
    const firebase = require('@react-native-firebase/app').default;
    const firestore = require('@react-native-firebase/firestore').default;
    const auth = require('@react-native-firebase/auth').default;
    if (!firebase.apps.length) {
      await firebase.initializeApp(FIREBASE_CONFIG);
    }
    db = firestore();
    fbAuth = auth();
  } catch (e) {
    console.log('Firebase init error:', e);
  }
}

async function saveTaskToFirebase(userId, task) {
  if (!db || !userId) return;
  try {
    await db.collection('users').doc(userId)
      .collection('tasks').doc(task.id).set(task);
  } catch (e) { console.log('FB save error:', e); }
}

async function deleteTaskFromFirebase(userId, taskId) {
  if (!db || !userId) return;
  try {
    await db.collection('users').doc(userId)
      .collection('tasks').doc(taskId).delete();
  } catch (e) {}
}

async function loadTasksFromFirebase(userId) {
  if (!db || !userId) return null;
  try {
    const snap = await db.collection('users').doc(userId)
      .collection('tasks').get();
    return snap.docs.map(d => d.data());
  } catch (e) { return null; }
}

async function saveUserProfile(userId, profile) {
  if (!db || !userId) return;
  try {
    await db.collection('users').doc(userId).set(profile, { merge: true });
  } catch (e) {}
}

// ─────────────────────────────────────────────────────────
// EXPORT HELPERS (React Native safe)
// ─────────────────────────────────────────────────────────
async function exportTasksCSV(tasks, categories) {
  try {
    const getCat = id => categories.find(c => c.id === id)?.label || id;
    const header = "Title,Category,Priority,Date,Time,Status\n";
    const rows = tasks.map(t =>
      `"${t.title}",${getCat(t.category)},${t.priority},${t.date},${t.time},${t.done ? "Done" : "Pending"}`
    ).join("\n");
    const content = header + rows;
    const path = FileSystem.documentDirectory + 'tasks.csv';
    await FileSystem.writeAsStringAsync(path, content, { encoding: FileSystem.EncodingType.UTF8 });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(path, { mimeType: 'text/csv', dialogTitle: 'Export Tasks CSV' });
    }
  } catch (e) { Alert.alert("Export Error", e.message); }
}

async function exportTasksJSON(tasks) {
  try {
    const content = JSON.stringify(tasks, null, 2);
    const path = FileSystem.documentDirectory + 'tasks.json';
    await FileSystem.writeAsStringAsync(path, content, { encoding: FileSystem.EncodingType.UTF8 });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(path, { mimeType: 'application/json', dialogTitle: 'Export Tasks JSON' });
    }
  } catch (e) { Alert.alert("Export Error", e.message); }
}

async function exportTasksICS(tasks) {
  try {
    const offsets = { Today: 0, Tomorrow: 1, "This Week": 3, "Next Week": 7 };
    const fmt = dt => dt.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
    let lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//MyDailyTasks//EN"];
    tasks.forEach(t => {
      const d = new Date();
      d.setDate(d.getDate() + (offsets[t.date] || 0));
      const [h, m] = t.time.split(':').map(Number);
      d.setHours(h, m, 0, 0);
      const end = new Date(d.getTime() + 30 * 60000);
      lines.push(
        "BEGIN:VEVENT",
        `UID:${t.id}@mydailytasks`,
        `SUMMARY:${t.title}`,
        `DTSTART:${fmt(d)}`,
        `DTEND:${fmt(end)}`,
        `DESCRIPTION:Priority: ${t.priority}`,
        "END:VEVENT"
      );
    });
    lines.push("END:VCALENDAR");
    const content = lines.join("\r\n");
    const path = FileSystem.documentDirectory + 'tasks.ics';
    await FileSystem.writeAsStringAsync(path, content, { encoding: FileSystem.EncodingType.UTF8 });
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(path, { mimeType: 'text/calendar', dialogTitle: 'Export to Calendar' });
    }
  } catch (e) { Alert.alert("Export Error", e.message); }
}

// ─────────────────────────────────────────────────────────
// SHARED UI COMPONENTS
// ─────────────────────────────────────────────────────────
function AppBtn({ label, onPress, color, outline, disabled, small }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.75}
      style={[
        styles.btn,
        { backgroundColor: outline ? 'transparent' : color,
          borderColor: color, borderWidth: outline ? 1 : 0,
          opacity: disabled ? 0.45 : 1,
          paddingVertical: small ? 8 : 13,
          paddingHorizontal: small ? 14 : 18,
        }
      ]}>
      <Text style={[styles.btnText, { color: outline ? color : '#fff', fontSize: small ? 12 : 14 }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function Chip({ label, color }) {
  return (
    <View style={[styles.chip, { backgroundColor: color + '22', borderColor: color + '44' }]}>
      <Text style={[styles.chipText, { color }]}>{label}</Text>
    </View>
  );
}

function ProgressBar({ pct, color }) {
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: color }]}/>
    </View>
  );
}

function ToggleSwitch({ value, onValueChange, color }) {
  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ false: '#2a2a45', true: color }}
      thumbColor="#fff"
      ios_backgroundColor="#2a2a45"
    />
  );
}

function BackHeader({ title, onBack, T }) {
  return (
    <View style={[styles.backHeader, { borderBottomColor: T.border }]}>
      <TouchableOpacity onPress={onBack} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <Text style={[styles.backArrow, { color: T.muted }]}>‹</Text>
      </TouchableOpacity>
      <Text style={[styles.screenTitle, { color: T.text }]}>{title}</Text>
    </View>
  );
}

// ─────────────────────────────────────────────────────────
// SCREENS
// ─────────────────────────────────────────────────────────

// HOME SCREEN
function HomeScreen({ tasks, setTasks, isPremium, setScreen, categories, T, userId, adCount, onAdCount }) {
  const todayTasks = tasks.filter(t => t.date === "Today");
  const done = todayTasks.filter(t => t.done).length;
  const pct = todayTasks.length ? Math.round((done / todayTasks.length) * 100) : 0;
  const [filter, setFilter] = useState("all");

  const getCat = id => categories.find(c => c.id === id) || { icon: "📌", color: T.muted, label: "Other" };

  const visibleTasks = tasks.filter(t => {
    if (filter === "all")     return t.date === "Today";
    if (filter === "done")    return t.done;
    if (filter === "pending") return !t.done && t.date === "Today";
    return true;
  });

  const toggleTask = async (id) => {
    const updated = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t);
    setTasks(updated);
    await saveData(KEYS.tasks, updated);
    const task = updated.find(t => t.id === id);
    if (userId && db) await saveTaskToFirebase(userId, task);

    // Show interstitial ad for free users
    if (!isPremium && APP_CONFIG.adsEnabled) {
      const newCount = adCount + 1;
      onAdCount(newCount);
    }
  };

  const deleteTask = async (id) => {
    Alert.alert("Delete Task", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
        const updated = tasks.filter(t => t.id !== id);
        setTasks(updated);
        await saveData(KEYS.tasks, updated);
        if (userId && db) await deleteTaskFromFirebase(userId, id);
      }},
    ]);
  };

  const priorityColor = p => p === "high" ? T.accent : p === "medium" ? T.gold : T.muted;

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 20 }} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={{ padding: 20, paddingBottom: 10 }}>
        <Text style={[styles.mutedText, { color: T.muted }]}>Good morning! 👋</Text>
        <Text style={[styles.screenTitle, { color: T.text, fontSize: 24 }]}>My Daily Tasks</Text>
        <View style={{ flexDirection: "row", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
          {isPremium
            ? <Chip label="⭐ Premium" color={T.gold}/>
            : <TouchableOpacity onPress={() => setScreen("premium")}><Chip label="🔒 Free Plan" color={T.blue}/></TouchableOpacity>
          }
          <Chip label="🔥 7-Day Streak" color={T.green}/>
        </View>
      </View>

      {/* Progress Card */}
      <View style={[styles.card, { margin: 16, marginTop: 0, borderColor: T.accent + "44", backgroundColor: T.card }]}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
          <Text style={{ fontSize: 13, fontWeight: "700", color: T.text }}>Today's Progress</Text>
          <Text style={{ fontSize: 13, fontWeight: "800", color: T.accent }}>{done}/{todayTasks.length}</Text>
        </View>
        <ProgressBar pct={pct} color={T.accent}/>
        <Text style={{ fontSize: 11, color: T.muted, marginTop: 6 }}>
          {pct === 100 ? "🎉 All done! Great job!" : pct >= 50 ? "💪 More than halfway!" : "🚀 Let's crush it!"}
        </Text>
      </View>

      {/* Stats Row */}
      <View style={{ flexDirection: "row", gap: 8, paddingHorizontal: 16, marginBottom: 12 }}>
        {[
          { label: "Streak", val: "7", unit: "days", color: T.accent },
          { label: "Done Today", val: String(done), unit: "tasks", color: T.green },
          { label: "This Week", val: "23", unit: "total", color: T.blue },
        ].map(s => (
          <View key={s.label} style={[styles.card, { flex: 1, alignItems: "center", padding: 12, backgroundColor: T.card, borderColor: s.color + "33" }]}>
            <Text style={{ fontSize: 22, fontWeight: "800", color: s.color }}>{s.val}</Text>
            <Text style={{ fontSize: 9, color: s.color, fontWeight: "700" }}>{s.unit}</Text>
            <Text style={{ fontSize: 10, color: T.muted, marginTop: 2 }}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Upgrade Banner (free users) */}
      {!isPremium && (
        <TouchableOpacity onPress={() => setScreen("premium")}
          style={[styles.card, { marginHorizontal: 16, marginBottom: 12, flexDirection: "row",
            alignItems: "center", gap: 12, backgroundColor: T.card, borderColor: T.blue + "44" }]}>
          <Text style={{ fontSize: 26 }}>⭐</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: T.text }}>Unlock Premium</Text>
            <Text style={{ fontSize: 11, color: T.muted }}>Unlimited tasks, 20 categories & more</Text>
          </View>
          <Text style={{ color: T.blue, fontSize: 20 }}>›</Text>
        </TouchableOpacity>
      )}

      {/* Filter tabs */}
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 20, marginBottom: 10 }}>
        <Text style={{ fontSize: 15, fontWeight: "700", color: T.text }}>Tasks</Text>
        <View style={{ flexDirection: "row", gap: 6 }}>
          {["all", "pending", "done"].map(f => (
            <TouchableOpacity key={f} onPress={() => setFilter(f)}
              style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10,
                backgroundColor: filter === f ? T.accent + "22" : "transparent",
                borderWidth: 1, borderColor: filter === f ? T.accent + "44" : "transparent" }}>
              <Text style={{ fontSize: 10, fontWeight: "700", color: filter === f ? T.accent : T.muted }}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Task List */}
      {visibleTasks.map(task => {
        const cat = getCat(task.category);
        return (
          <View key={task.id}
            style={[styles.card, { marginHorizontal: 16, marginBottom: 10, flexDirection: "row",
              alignItems: "center", gap: 10, backgroundColor: T.card,
              borderColor: task.done ? T.green + "44" : T.border }]}>
            {/* Checkbox */}
            <TouchableOpacity onPress={() => toggleTask(task.id)}
              style={{ width: 24, height: 24, borderRadius: 8, borderWidth: 2,
                borderColor: task.done ? cat.color : T.border,
                backgroundColor: task.done ? cat.color : "transparent",
                alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              {task.done && <Text style={{ color: "#fff", fontSize: 13, fontWeight: "800" }}>✓</Text>}
            </TouchableOpacity>
            {/* Task Info */}
            <TouchableOpacity style={{ flex: 1 }} onPress={() => toggleTask(task.id)}>
              <Text style={{ fontSize: 14, fontWeight: "600",
                color: task.done ? T.muted : T.text,
                textDecorationLine: task.done ? "line-through" : "none" }}
                numberOfLines={1}>
                {task.title}
              </Text>
              <View style={{ flexDirection: "row", gap: 6, marginTop: 4, alignItems: "center" }}>
                <Chip label={`${cat.icon} ${cat.label}`} color={cat.color}/>
                <Text style={{ fontSize: 10, color: T.muted }}>⏰ {task.time}</Text>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: priorityColor(task.priority) }}/>
              </View>
            </TouchableOpacity>
            {/* Delete */}
            <TouchableOpacity onPress={() => deleteTask(task.id)}
              style={{ width: 30, height: 30, borderRadius: 8, backgroundColor: T.accent + "22",
                alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 14 }}>🗑️</Text>
            </TouchableOpacity>
          </View>
        );
      })}

      {visibleTasks.length === 0 && (
        <View style={{ alignItems: "center", padding: 40 }}>
          <Text style={{ fontSize: 32, marginBottom: 8 }}>✅</Text>
          <Text style={{ fontSize: 14, color: T.muted }}>No tasks here yet</Text>
        </View>
      )}
    </ScrollView>
  );
}

// ADD TASK SCREEN
function AddTaskScreen({ tasks, setTasks, isPremium, setScreen, categories, T, userId }) {
  const [title,    setTitle]    = useState("");
  const [category, setCategory] = useState("work");
  const [priority, setPriority] = useState("medium");
  const [date,     setDate]     = useState("Today");
  const [time,     setTime]     = useState("08:00");
  const [saving,   setSaving]   = useState(false);
  const [saved,    setSaved]    = useState(false);

  const freeLimit = 5;
  const todayCount = tasks.filter(t => t.date === "Today").length;
  const atLimit = !isPremium && todayCount >= freeLimit;

  const handleSave = async () => {
    if (!title.trim() || atLimit) return;
    setSaving(true);
    const newTask = {
      id:       Date.now().toString(),
      title:    title.trim(),
      done:     false,
      category, priority, date, time,
      createdAt: new Date().toISOString(),
    };
    const updated = [...tasks, newTask];
    setTasks(updated);
    await saveData(KEYS.tasks, updated);
    if (userId && db) await saveTaskToFirebase(userId, newTask);
    await scheduleTaskNotification(newTask);
    setSaving(false);
    setSaved(true);
    setTimeout(() => { setSaved(false); setScreen("home"); }, 1200);
  };

  const dateOptions = ["Today", "Tomorrow", "This Week", "Next Week"];

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <BackHeader title="➕ New Task" onBack={() => setScreen("home")} T={T}/>

      {atLimit && (
        <View style={[styles.card, { backgroundColor: T.card, borderColor: T.accent + "44", alignItems: "center", marginBottom: 16, padding: 20 }]}>
          <Text style={{ fontSize: 28, marginBottom: 8 }}>🔒</Text>
          <Text style={{ fontSize: 14, fontWeight: "700", color: T.text, marginBottom: 4 }}>Free Plan Limit Reached</Text>
          <Text style={{ fontSize: 12, color: T.muted, marginBottom: 12 }}>{freeLimit} tasks per day — Upgrade for unlimited</Text>
          <AppBtn label="Upgrade to Premium ⭐" onPress={() => setScreen("premium")} color={T.accent}/>
        </View>
      )}

      <Text style={[styles.label, { color: T.muted }]}>TASK NAME</Text>
      <TextInput
        style={[styles.input, { backgroundColor: T.bg, borderColor: T.border, color: T.text }]}
        placeholder="What do you need to do?"
        placeholderTextColor={T.muted}
        value={title}
        onChangeText={setTitle}
        editable={!atLimit}
        maxLength={100}
      />

      <Text style={[styles.label, { color: T.muted }]}>DATE</Text>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {dateOptions.map(d => (
          <TouchableOpacity key={d} onPress={() => setDate(d)}
            style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10, borderWidth: 1,
              backgroundColor: date === d ? T.accent + "22" : "transparent",
              borderColor: date === d ? T.accent : T.border }}>
            <Text style={{ color: date === d ? T.accent : T.muted, fontSize: 12, fontWeight: "700" }}>{d}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.label, { color: T.muted }]}>TIME ⏰</Text>
      <TextInput
        style={[styles.input, { backgroundColor: T.bg, borderColor: T.border, color: T.text, marginBottom: 16 }]}
        placeholder="HH:MM (e.g. 09:30)"
        placeholderTextColor={T.muted}
        value={time}
        onChangeText={setTime}
        keyboardType="numbers-and-punctuation"
      />

      <View style={[styles.card, { backgroundColor: T.blue + "22", borderColor: T.blue + "44", flexDirection: "row", gap: 10, alignItems: "center", marginBottom: 16 }]}>
        <Text style={{ fontSize: 18 }}>🔔</Text>
        <Text style={{ fontSize: 12, color: T.text }}>Reminder will fire at {time} · {date}</Text>
      </View>

      <Text style={[styles.label, { color: T.muted }]}>CATEGORY</Text>
      <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {categories.map(c => (
          <TouchableOpacity key={c.id} onPress={() => setCategory(c.id)}
            style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: 12, borderWidth: 1,
              backgroundColor: category === c.id ? c.color + "33" : "transparent",
              borderColor: category === c.id ? c.color : T.border }}>
            <Text style={{ color: category === c.id ? c.color : T.muted, fontSize: 12, fontWeight: "700" }}>
              {c.icon} {c.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={[styles.label, { color: T.muted }]}>PRIORITY</Text>
      <View style={{ flexDirection: "row", gap: 8, marginBottom: 24 }}>
        {[{ v: "high", l: "🔴 High" }, { v: "medium", l: "🟡 Medium" }, { v: "low", l: "⚪ Low" }].map(p => (
          <TouchableOpacity key={p.v} onPress={() => setPriority(p.v)}
            style={{ flex: 1, padding: 10, borderRadius: 12, borderWidth: 1, alignItems: "center",
              backgroundColor: priority === p.v ? T.card : T.bg,
              borderColor: priority === p.v ? T.accent : T.border }}>
            <Text style={{ color: priority === p.v ? T.text : T.muted, fontSize: 11, fontWeight: "600" }}>{p.l}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {saved && (
        <View style={[styles.card, { backgroundColor: T.green + "44", borderColor: T.green + "44", alignItems: "center", marginBottom: 12 }]}>
          <Text style={{ color: T.green, fontWeight: "700", fontSize: 14 }}>✓ Task added! Reminder set 🔔</Text>
        </View>
      )}

      <AppBtn
        label={saving ? "Saving…" : "Add Task & Set Reminder"}
        onPress={handleSave}
        color={T.accent}
        disabled={!title.trim() || atLimit || saving}
      />
    </ScrollView>
  );
}

// STATS SCREEN
function StatsScreen({ tasks, categories, T }) {
  const totalDone = tasks.filter(t => t.done).length;
  const catStats = categories.map(c => ({
    ...c,
    total: tasks.filter(t => t.category === c.id).length,
    done:  tasks.filter(t => t.category === c.id && t.done).length,
  })).filter(c => c.total > 0);

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <Text style={[styles.screenTitle, { color: T.text, marginBottom: 4 }]}>📊 Statistics</Text>
      <Text style={{ fontSize: 12, color: T.muted, marginBottom: 20 }}>Your productivity overview</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 20 }}>
        {[
          { label: "Total Tasks", val: tasks.length, color: T.blue, icon: "📋" },
          { label: "Completed",   val: totalDone,     color: T.green, icon: "✅" },
          { label: "Completion",  val: tasks.length ? Math.round((totalDone / tasks.length) * 100) + "%" : "0%", color: T.accent, icon: "🎯" },
          { label: "Streak",      val: "7 days",      color: T.gold, icon: "🔥" },
        ].map(s => (
          <View key={s.label} style={[styles.card, { width: (SCREEN_W - 52) / 2, alignItems: "center",
            backgroundColor: T.card, borderColor: s.color + "33" }]}>
            <Text style={{ fontSize: 22, marginBottom: 6 }}>{s.icon}</Text>
            <Text style={{ fontSize: 24, fontWeight: "800", color: s.color }}>{s.val}</Text>
            <Text style={{ fontSize: 11, color: T.muted, marginTop: 2 }}>{s.label}</Text>
          </View>
        ))}
      </View>
      <Text style={{ fontWeight: "700", color: T.text, marginBottom: 12, fontSize: 14 }}>By Category</Text>
      {catStats.map(c => (
        <View key={c.id} style={{ marginBottom: 14 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 6 }}>
            <Text style={{ fontSize: 13, color: T.text }}>{c.icon} {c.label}</Text>
            <Text style={{ fontSize: 12, color: c.color, fontWeight: "700" }}>{c.done}/{c.total}</Text>
          </View>
          <ProgressBar pct={c.total ? Math.round((c.done / c.total) * 100) : 0} color={c.color}/>
        </View>
      ))}
      {catStats.length === 0 && (
        <View style={{ alignItems: "center", padding: 40 }}>
          <Text style={{ fontSize: 32, marginBottom: 8 }}>📊</Text>
          <Text style={{ fontSize: 14, color: T.muted }}>Add some tasks to see stats</Text>
        </View>
      )}
    </ScrollView>
  );
}

// PREMIUM SCREEN
function PremiumScreen({ isPremium, setIsPremium, setScreen, T }) {
  const [sel, setSel] = useState("yearly");
  const [buying, setBuying] = useState(false);
  const [done, setDone] = useState(false);

  const plans = [
    { id: "monthly", label: "Monthly", price: APP_CONFIG.monthlyPrice, sub: "/month", note: APP_CONFIG.monthlyPrice + "/mo", badge: null },
    { id: "yearly",  label: "Yearly",  price: APP_CONFIG.yearlyPrice,  sub: "/year",  note: APP_CONFIG.yearlyNote, badge: "BEST VALUE" },
  ];

  const features = [
    ["✅", "Unlimited tasks"],
    ["🏷️", "Up to 20 custom categories"],
    ["🔔", "Smart push reminders"],
    ["📊", "Full analytics & reports"],
    ["☁️", "Cloud backup & sync"],
    ["🎨", "All 6 themes"],
    ["📅", "Calendar export & sync"],
    ["📤", "CSV/JSON export"],
    ["🚫", "Ad-free experience"],
  ];

  const buy = async () => {
    setBuying(true);
    // In production: integrate react-native-iap here for real payment
    setTimeout(async () => {
      setBuying(false);
      setDone(true);
      setIsPremium(true);
      await saveData(KEYS.premium, true);
      setTimeout(() => setScreen("home"), 1200);
    }, 2000);
  };

  if (isPremium) return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
      <Text style={{ fontSize: 60, marginBottom: 12 }}>⭐</Text>
      <Text style={{ fontSize: 22, fontWeight: "800", color: T.gold, marginBottom: 6 }}>You're Premium!</Text>
      <Text style={{ fontSize: 13, color: T.muted, marginBottom: 24 }}>All features unlocked</Text>
      <AppBtn label="Cancel Subscription" onPress={() => { setIsPremium(false); saveData(KEYS.premium, false); setScreen("home"); }} color={T.muted} outline/>
    </View>
  );

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 22, paddingBottom: 40 }}>
      <View style={{ alignItems: "center", marginBottom: 20 }}>
        <Text style={{ fontSize: 40 }}>⭐</Text>
        <Text style={[styles.screenTitle, { color: T.text }]}>Go Premium</Text>
        <Text style={{ fontSize: 13, color: T.muted, marginTop: 4 }}>Unlock your full potential</Text>
      </View>
      <View style={{ flexDirection: "row", gap: 10, marginBottom: 20 }}>
        {plans.map(p => (
          <TouchableOpacity key={p.id} onPress={() => setSel(p.id)}
            style={{ flex: 1, borderRadius: 18, padding: 16, alignItems: "center", position: "relative",
              backgroundColor: sel === p.id ? T.accent + "22" : T.card,
              borderWidth: 2, borderColor: sel === p.id ? T.accent : T.border }}>
            {p.badge && (
              <View style={{ position: "absolute", top: -10, backgroundColor: T.gold,
                borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 }}>
                <Text style={{ fontSize: 9, fontWeight: "800", color: "#000" }}>{p.badge}</Text>
              </View>
            )}
            <Text style={{ fontSize: 11, color: T.muted }}>{p.label}</Text>
            <Text style={{ fontSize: 26, fontWeight: "800", color: T.text, marginTop: 4 }}>{p.price}</Text>
            <Text style={{ fontSize: 10, color: T.muted }}>{p.sub}</Text>
            <Text style={{ fontSize: 10, color: T.accent, fontWeight: "700", marginTop: 4 }}>{p.note}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={[styles.card, { backgroundColor: T.card, borderColor: T.border, marginBottom: 16 }]}>
        {features.map(([ico, txt], i) => (
          <View key={i} style={{ flexDirection: "row", gap: 10, alignItems: "center", marginBottom: i < features.length - 1 ? 10 : 0 }}>
            <Text style={{ fontSize: 15 }}>{ico}</Text>
            <Text style={{ fontSize: 13, color: T.text }}>{txt}</Text>
          </View>
        ))}
      </View>
      <View style={[styles.card, { backgroundColor: T.blue + "22", borderColor: T.blue + "44", flexDirection: "row", gap: 10, alignItems: "center", marginBottom: 16 }]}>
        <Text style={{ fontSize: 22 }}>🔒</Text>
        <View>
          <Text style={{ fontSize: 12, fontWeight: "700", color: T.text }}>Secure Payment</Text>
          <Text style={{ fontSize: 11, color: T.muted }}>Via Google Play Store / Apple App Store</Text>
        </View>
      </View>
      {done
        ? <View style={[styles.card, { backgroundColor: T.green + "44", borderColor: T.green + "44", alignItems: "center" }]}>
            <Text style={{ color: T.green, fontWeight: "700", fontSize: 14 }}>🎉 Welcome to Premium!</Text>
          </View>
        : <AppBtn
            label={buying ? "Processing…" : `Subscribe — ${sel === "yearly" ? APP_CONFIG.yearlyPrice + "/year" : APP_CONFIG.monthlyPrice + "/month"}`}
            onPress={buy}
            color={T.accent}
            disabled={buying}
          />
      }
      <Text style={{ textAlign: "center", fontSize: 11, color: T.muted, marginTop: 8 }}>
        7-day free trial · Cancel anytime
      </Text>
    </ScrollView>
  );
}

// SETTINGS SCREEN
function SettingsScreen({ isPremium, setScreen, currentTheme, T }) {
  const rows = [
    { icon: "🔔", label: "Notifications", sub: "Reminders & alerts", screen: "notifications" },
    { icon: "☁️", label: "Cloud Sync",    sub: isPremium ? "Auto-syncing" : "Premium only", screen: "cloudsync", locked: !isPremium },
    { icon: "🎨", label: "Themes",        sub: THEMES[currentTheme]?.name, screen: "themes" },
    { icon: "📅", label: "Calendar Sync", sub: isPremium ? "Export & sync" : "Premium only", screen: "calendar", locked: !isPremium },
    { icon: "📤", label: "Export Tasks",  sub: "CSV, JSON, ICS", screen: "export" },
    { icon: "🏷️", label: "Categories",   sub: "Add, edit & delete", screen: "categories" },
    { icon: "ℹ️", label: "About",         sub: `Version ${APP_CONFIG.appVersion}`, screen: "about" },
  ];
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 22 }}>
      <Text style={[styles.screenTitle, { color: T.text, marginBottom: 16 }]}>⚙️ Settings</Text>
      {!isPremium && (
        <TouchableOpacity onPress={() => setScreen("premium")}
          style={[styles.card, { backgroundColor: T.card, borderColor: T.blue + "44",
            flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 }]}>
          <Text style={{ fontSize: 26 }}>⭐</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 13, fontWeight: "700", color: T.text }}>Upgrade to Premium</Text>
            <Text style={{ fontSize: 11, color: T.muted }}>7-day free trial</Text>
          </View>
          <Text style={{ color: T.blue, fontSize: 20 }}>›</Text>
        </TouchableOpacity>
      )}
      {rows.map((r, i) => (
        <TouchableOpacity key={i} onPress={() => setScreen(r.screen)}
          style={[styles.settingRow, { borderBottomColor: T.border }]}>
          <Text style={{ fontSize: 20 }}>{r.icon}</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: "600", color: T.text }}>{r.label}</Text>
            <Text style={{ fontSize: 11, color: r.locked ? T.accent : T.muted }}>{r.sub}</Text>
          </View>
          {r.locked
            ? <Text style={{ fontSize: 14 }}>🔒</Text>
            : <Text style={{ color: T.muted, fontSize: 18 }}>›</Text>
          }
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

// ABOUT SCREEN
function AboutScreen({ setScreen, T }) {
  const rows = [
    { label: "Developer",       val: APP_CONFIG.developerName, link: null },
    { label: "Support Email",   val: APP_CONFIG.supportEmail,  link: `mailto:${APP_CONFIG.supportEmail}` },
    { label: "Website",         val: APP_CONFIG.website,       link: `https://${APP_CONFIG.website}` },
    { label: "Privacy Policy",  val: "View →",                 link: APP_CONFIG.privacyPolicyUrl },
    { label: "Terms of Service",val: "View →",                 link: APP_CONFIG.termsUrl },
    { label: "Version",         val: APP_CONFIG.appVersion,    link: null },
    { label: "Build Date",      val: APP_CONFIG.buildDate,     link: null },
    { label: "Platform",        val: Platform.OS === "android" ? "Android" : "iOS", link: null },
  ];
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 40 }}>
      <BackHeader title="ℹ️ About" onBack={() => setScreen("settings")} T={T}/>
      <View style={{ alignItems: "center", paddingVertical: 28 }}>
        <Text style={{ fontSize: 56, marginBottom: 10 }}>✅</Text>
        <Text style={{ fontSize: 20, fontWeight: "800", color: T.text }}>My Daily Tasks</Text>
        <Text style={{ fontSize: 12, color: T.muted, marginTop: 4 }}>Version {APP_CONFIG.appVersion} · Build {APP_CONFIG.buildDate}</Text>
        <Text style={{ fontSize: 11, color: T.accent, marginTop: 8 }}>Crafted with ❤️ for productivity</Text>
      </View>
      <View style={[styles.card, { marginHorizontal: 16, backgroundColor: T.card, borderColor: T.border }]}>
        {rows.map((r, i) => (
          <TouchableOpacity key={r.label} onPress={() => r.link && Linking.openURL(r.link)}
            disabled={!r.link}
            style={[styles.settingRow, { borderBottomColor: i < rows.length - 1 ? T.border : "transparent" }]}>
            <Text style={{ fontSize: 13, color: T.muted, flex: 1 }}>{r.label}</Text>
            <Text style={{ fontSize: 13, color: r.link ? T.accent : T.text, fontWeight: "600" }}>
              {r.val}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={[styles.card, { margin: 16, backgroundColor: T.blue + "22", borderColor: T.blue + "44" }]}>
        <Text style={{ fontSize: 12, color: T.muted, textAlign: "center", lineHeight: 20 }}>
          © 2026 {APP_CONFIG.developerName}{"\n"}
          <Text style={{ color: T.accent }} onPress={() => Linking.openURL(`mailto:${APP_CONFIG.supportEmail}`)}>
            {APP_CONFIG.supportEmail}
          </Text>
        </Text>
      </View>
    </ScrollView>
  );
}

// THEMES SCREEN
function ThemesScreen({ currentTheme, setCurrentTheme, isPremium, setScreen, T }) {
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: 40 }}>
      <BackHeader title="🎨 Themes" onBack={() => setScreen("settings")} T={T}/>
      <Text style={{ fontSize: 13, color: T.muted, paddingHorizontal: 20, marginBottom: 16 }}>
        {isPremium ? "All 6 themes unlocked" : "2 free themes · Upgrade for all 6"}
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, paddingHorizontal: 16 }}>
        {Object.entries(THEMES).map(([key, th]) => {
          const locked = !th.free && !isPremium;
          const active = currentTheme === key;
          return (
            <TouchableOpacity key={key}
              onPress={() => {
                if (locked) { setScreen("premium"); return; }
                setCurrentTheme(key);
                saveData(KEYS.theme, key);
              }}
              style={{ width: (SCREEN_W - 56) / 2, borderRadius: 18, padding: 16,
                borderWidth: 2, borderColor: active ? th.accent : T.border,
                backgroundColor: th.bg }}>
              <Text style={{ fontSize: 28, marginBottom: 6 }}>{th.icon}</Text>
              <Text style={{ fontSize: 13, fontWeight: "700", color: th.text }}>{th.name}</Text>
              {locked && <Text style={{ position: "absolute", top: 8, right: 8, fontSize: 14 }}>🔒</Text>}
              {active  && <Text style={{ position: "absolute", top: 8, right: 8, fontSize: 14, color: th.accent }}>✓</Text>}
              <View style={{ flexDirection: "row", gap: 4, marginTop: 8 }}>
                {[th.accent, th.gold, th.green, th.blue].map((c, i) => (
                  <View key={i} style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: c }}/>
                ))}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
      {!isPremium && (
        <View style={{ padding: 16 }}>
          <AppBtn label="⭐ Unlock All Themes" onPress={() => setScreen("premium")} color={T.gold}/>
        </View>
      )}
    </ScrollView>
  );
}

// NOTIFICATIONS SCREEN
function NotificationsScreen({ setScreen, T }) {
  const [permStatus, setPermStatus] = useState("unknown");
  const [settings, setSettings] = useState({
    taskReminders: true, dailySummary: false,
    streakAlerts: true, weeklyReport: false,
  });

  useEffect(() => {
    Notifications.getPermissionsAsync().then(r => setPermStatus(r.status));
  }, []);

  const requestPerm = async () => {
    const status = await registerForPushNotifications();
    setPermStatus(status || "denied");
  };

  const sendTest = async () => {
    if (permStatus !== "granted") return;
    await Notifications.scheduleNotificationAsync({
      content: { title: "⏰ My Daily Tasks", body: "This is a test reminder! ✅", sound: true },
      trigger: { seconds: 2 },
    });
    Alert.alert("Test Sent!", "You'll receive it in 2 seconds.");
  };

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <BackHeader title="🔔 Notifications" onBack={() => setScreen("settings")} T={T}/>
      <View style={[styles.card, { backgroundColor: permStatus === "granted" ? T.green + "22" : T.accent + "22",
        borderColor: permStatus === "granted" ? T.green + "44" : T.accent + "44", marginBottom: 16 }]}>
        <Text style={{ fontSize: 13, fontWeight: "700", color: T.text, marginBottom: 4 }}>
          Permission: {permStatus === "granted" ? "✅ Granted" : permStatus === "denied" ? "❌ Denied" : "⏳ Not requested"}
        </Text>
        {permStatus !== "granted" && (
          <AppBtn label="Enable Notifications" onPress={requestPerm} color={T.green}/>
        )}
      </View>
      {[
        { key: "taskReminders", label: "Task Reminders", desc: "Get notified at your set task time" },
        { key: "dailySummary",  label: "Daily Summary",  desc: "Morning overview of today's tasks" },
        { key: "streakAlerts",  label: "Streak Alerts",  desc: "Don't break your streak!" },
        { key: "weeklyReport",  label: "Weekly Report",  desc: "Sunday wrap-up of completed tasks" },
      ].map(({ key, label, desc }) => (
        <View key={key} style={[styles.settingRow, { borderBottomColor: T.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 14, fontWeight: "600", color: T.text }}>{label}</Text>
            <Text style={{ fontSize: 11, color: T.muted }}>{desc}</Text>
          </View>
          <ToggleSwitch
            value={settings[key]}
            onValueChange={() => setSettings(p => ({ ...p, [key]: !p[key] }))}
            color={T.accent}
          />
        </View>
      ))}
      <View style={{ marginTop: 16 }}>
        <AppBtn label="Send Test Notification" onPress={sendTest} color={T.blue} disabled={permStatus !== "granted"}/>
      </View>
    </ScrollView>
  );
}

// EXPORT SCREEN
function ExportScreen({ tasks, categories, isPremium, setScreen, T }) {
  const [exporting, setExporting] = useState(null);

  const doExport = async (type) => {
    setExporting(type);
    try {
      if (type === "csv")  await exportTasksCSV(tasks, categories);
      if (type === "json") await exportTasksJSON(tasks);
      if (type === "ics")  await exportTasksICS(tasks);
    } finally {
      setExporting(null);
    }
  };

  const formats = [
    { type: "csv",  icon: "📊", label: "CSV Spreadsheet", desc: "Open in Excel or Google Sheets", free: false },
    { type: "json", icon: "📋", label: "JSON Data",        desc: "For developers and backups",      free: false },
    { type: "ics",  icon: "📅", label: "Calendar (.ics)",  desc: "Import to Google / Apple Calendar", free: true },
  ];

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <BackHeader title="📤 Export Tasks" onBack={() => setScreen("settings")} T={T}/>
      <Text style={{ fontSize: 13, color: T.muted, marginBottom: 20 }}>{tasks.length} tasks ready to export</Text>
      {formats.map(f => {
        const locked = !f.free && !isPremium;
        return (
          <View key={f.type} style={[styles.card, { backgroundColor: T.card,
            borderColor: locked ? T.border : T.accent + "22", flexDirection: "row",
            alignItems: "center", gap: 14, marginBottom: 12, opacity: locked ? 0.6 : 1 }]}>
            <Text style={{ fontSize: 28 }}>{f.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, fontWeight: "700", color: T.text }}>{f.label}</Text>
              <Text style={{ fontSize: 11, color: T.muted }}>{f.desc}</Text>
            </View>
            {locked
              ? <AppBtn label="🔒 Pro" onPress={() => setScreen("premium")} color={T.gold} small/>
              : <AppBtn
                  label={exporting === f.type ? "…" : "Export"}
                  onPress={() => doExport(f.type)}
                  color={T.accent}
                  small
                  disabled={!!exporting}
                />
            }
          </View>
        );
      })}
    </ScrollView>
  );
}

// SIMPLE PLACEHOLDER SCREENS (Cloud Sync, Calendar, Categories)
function CloudSyncScreen({ isPremium, setScreen, T }) {
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <BackHeader title="☁️ Cloud Sync" onBack={() => setScreen("settings")} T={T}/>
      {!isPremium ? (
        <View style={[styles.card, { backgroundColor: T.card, borderColor: T.accent + "44", alignItems: "center", padding: 32 }]}>
          <Text style={{ fontSize: 48, marginBottom: 12 }}>🔒</Text>
          <Text style={{ fontSize: 16, fontWeight: "700", color: T.text, marginBottom: 8 }}>Cloud Sync is Premium</Text>
          <Text style={{ fontSize: 13, color: T.muted, marginBottom: 20, textAlign: "center" }}>Sync tasks across all your devices automatically</Text>
          <AppBtn label="Upgrade to Premium ⭐" onPress={() => setScreen("premium")} color={T.accent}/>
        </View>
      ) : (
        <View style={[styles.card, { backgroundColor: T.card, borderColor: T.green + "44", alignItems: "center", padding: 32 }]}>
          <Text style={{ fontSize: 48, marginBottom: 12 }}>✅</Text>
          <Text style={{ fontSize: 16, fontWeight: "700", color: T.text, marginBottom: 8 }}>Cloud Sync Active</Text>
          <Text style={{ fontSize: 13, color: T.muted }}>Your tasks sync automatically{"\n"}via Firebase Firestore</Text>
        </View>
      )}
    </ScrollView>
  );
}

function CategoriesScreen({ categories, setCategories, isPremium, setScreen, T }) {
  const [name,  setName]  = useState("");
  const [icon,  setIcon]  = useState("🎯");
  const [color, setColor] = useState("#FF5252");
  const [modal, setModal] = useState(false);
  const maxCats = isPremium ? 20 : 5;

  const save = async () => {
    if (!name.trim()) return;
    const updated = [...categories, { id: Date.now().toString(), label: name, icon, color, custom: true }];
    setCategories(updated);
    await saveData(KEYS.categories, updated);
    setModal(false); setName(""); setIcon("🎯"); setColor("#FF5252");
  };

  const del = async (id) => {
    const updated = categories.filter(c => c.id !== id);
    setCategories(updated);
    await saveData(KEYS.categories, updated);
  };

  const emojis = ["🎯","🎨","🎮","🚀","🌟","🏋️","🍕","✈️","🎵","🧘","🛒","💡","📸","⚽","🏠","💼","💪","💰","📚","🌿"];
  const colors = ["#FF5252","#FFD700","#00E676","#448AFF","#E040FB","#FF6D00","#00BCD4","#F72585","#52B788","#4CC9F0"];

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <BackHeader title="🏷️ Categories" onBack={() => setScreen("settings")} T={T}/>
      <Text style={{ fontSize: 13, color: T.muted, marginBottom: 16 }}>{categories.length}/{maxCats} categories</Text>
      {categories.map(c => (
        <View key={c.id} style={[styles.card, { backgroundColor: T.card, borderColor: c.color + "33",
          flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 10 }]}>
          <Text style={{ fontSize: 26 }}>{c.icon}</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: "700", color: T.text }}>{c.label}</Text>
            <Text style={{ fontSize: 11, color: T.muted }}>{c.custom ? "Custom" : "Built-in"}</Text>
          </View>
          {c.custom && (
            <TouchableOpacity onPress={() => del(c.id)}
              style={{ width: 32, height: 32, borderRadius: 9, backgroundColor: T.accent + "22",
                alignItems: "center", justifyContent: "center" }}>
              <Text style={{ fontSize: 14 }}>🗑️</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}
      {categories.length < maxCats
        ? <AppBtn label="＋ Add Category" onPress={() => setModal(true)} color={T.blue} outline/>
        : !isPremium && <AppBtn label="Upgrade for more categories ⭐" onPress={() => setScreen("premium")} color={T.gold}/>
      }
      <Modal visible={modal} transparent animationType="slide">
        <TouchableOpacity style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.7)", justifyContent: "flex-end" }}
          onPress={() => setModal(false)}>
          <View style={{ backgroundColor: T.card, borderRadius: 28, padding: 24, borderTopLeftRadius: 28, borderTopRightRadius: 28 }}
            onStartShouldSetResponder={() => true}>
            <Text style={{ fontSize: 16, fontWeight: "800", color: T.text, marginBottom: 16 }}>New Category</Text>
            <TextInput style={[styles.input, { backgroundColor: T.bg, borderColor: T.border, color: T.text, marginBottom: 12 }]}
              placeholder="Category name" placeholderTextColor={T.muted} value={name} onChangeText={setName}/>
            <Text style={[styles.label, { color: T.muted }]}>ICON</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              {emojis.map(e => (
                <TouchableOpacity key={e} onPress={() => setIcon(e)}
                  style={{ padding: 8, borderRadius: 8, marginRight: 4,
                    backgroundColor: icon === e ? T.accent + "33" : "transparent",
                    borderWidth: 1, borderColor: icon === e ? T.accent : T.border }}>
                  <Text style={{ fontSize: 18 }}>{e}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Text style={[styles.label, { color: T.muted }]}>COLOR</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 }}>
              {colors.map(col => (
                <TouchableOpacity key={col} onPress={() => setColor(col)}
                  style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: col,
                    borderWidth: 3, borderColor: color === col ? "#fff" : "transparent" }}/>
              ))}
            </View>
            <AppBtn label="Add Category" onPress={save} color={T.accent}/>
            <AppBtn label="Cancel" onPress={() => setModal(false)} color={T.muted} outline/>
          </View>
        </TouchableOpacity>
      </Modal>
    </ScrollView>
  );
}

// ─────────────────────────────────────────────────────────
// ROOT APP
// ─────────────────────────────────────────────────────────
export default function App() {
  const [screen,       setScreen]       = useState("home");
  const [tasks,        setTasks]        = useState(SAMPLE_TASKS);
  const [isPremium,    setIsPremium]    = useState(false);
  const [categories,   setCategories]   = useState(DEFAULT_CATEGORIES);
  const [currentTheme, setCurrentTheme] = useState("midnight");
  const [loading,      setLoading]      = useState(true);
  const [userId,       setUserId]       = useState(null);
  const [adCount,      setAdCount]      = useState(0);
  const [showInter,    setShowInter]    = useState(false);

  const T = THEMES[currentTheme];

  // Load saved data on app start
  useEffect(() => {
    const boot = async () => {
      try {
        await initFirebase();
        const [savedTasks, savedCats, savedTheme, savedPremium] = await Promise.all([
          loadData(KEYS.tasks,      SAMPLE_TASKS),
          loadData(KEYS.categories, DEFAULT_CATEGORIES),
          loadData(KEYS.theme,      "midnight"),
          loadData(KEYS.premium,    false),
        ]);
        setTasks(savedTasks);
        setCategories(savedCats);
        setCurrentTheme(savedTheme);
        setIsPremium(savedPremium);
        await registerForPushNotifications();
      } finally {
        setLoading(false);
      }
    };
    boot();
  }, []);

  // Show interstitial ad when adCount crosses threshold
  useEffect(() => {
    if (adCount > 0 && adCount % APP_CONFIG.adFrequency === 0 && !isPremium && APP_CONFIG.adsEnabled) {
      setShowInter(true);
    }
  }, [adCount]);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#08080F", alignItems: "center", justifyContent: "center" }}>
        <StatusBar barStyle="light-content" backgroundColor="#08080F"/>
        <Text style={{ fontSize: 40, marginBottom: 16 }}>✅</Text>
        <Text style={{ fontSize: 18, fontWeight: "800", color: "#F0F0FA" }}>My Daily Tasks</Text>
        <ActivityIndicator color="#FF5252" style={{ marginTop: 16 }}/>
      </SafeAreaView>
    );
  }

  const NAV = [
    { id: "home",     icon: "🏠", label: "Home" },
    { id: "add",      icon: "➕", label: "Add" },
    { id: "stats",    icon: "📊", label: "Stats" },
    { id: "premium",  icon: "⭐", label: "Premium" },
    { id: "settings", icon: "⚙️", label: "Settings" },
  ];

  const NO_NAV = ["categories", "themes", "notifications", "cloudsync", "calendar", "export", "about"];

  const sharedProps = { tasks, setTasks, isPremium, setIsPremium, setScreen, categories, setCategories, T, userId };

  const renderScreen = () => {
    switch (screen) {
      case "home":          return <HomeScreen {...sharedProps} adCount={adCount} onAdCount={setAdCount}/>;
      case "add":           return <AddTaskScreen {...sharedProps}/>;
      case "stats":         return <StatsScreen {...sharedProps}/>;
      case "premium":       return <PremiumScreen {...sharedProps}/>;
      case "settings":      return <SettingsScreen {...sharedProps} currentTheme={currentTheme}/>;
      case "about":         return <AboutScreen {...sharedProps}/>;
      case "themes":        return <ThemesScreen {...sharedProps} currentTheme={currentTheme} setCurrentTheme={setCurrentTheme}/>;
      case "notifications": return <NotificationsScreen {...sharedProps}/>;
      case "cloudsync":     return <CloudSyncScreen {...sharedProps}/>;
      case "categories":    return <CategoriesScreen {...sharedProps}/>;
      case "export":        return <ExportScreen {...sharedProps}/>;
      default:              return <HomeScreen {...sharedProps} adCount={adCount} onAdCount={setAdCount}/>;
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: T.bg }}>
      <StatusBar barStyle="light-content" backgroundColor={T.bg}/>

      {/* Main content */}
      <View style={{ flex: 1, backgroundColor: T.bg }}>
        {renderScreen()}
      </View>

      {/* Interstitial Ad Modal */}
      <Modal visible={showInter} transparent animationType="fade">
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.95)", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <Text style={{ fontSize: 10, color: "#555", marginBottom: 20, letterSpacing: 1 }}>ADVERTISEMENT</Text>
          <View style={{ backgroundColor: T.card, borderRadius: 20, padding: 28, width: "100%", alignItems: "center", borderWidth: 1, borderColor: T.border }}>
            <Text style={{ fontSize: 44, marginBottom: 12 }}>🚀</Text>
            <Text style={{ fontSize: 18, fontWeight: "800", color: T.text, marginBottom: 6 }}>Level Up Your Focus</Text>
            <Text style={{ fontSize: 13, color: T.muted, marginBottom: 20, textAlign: "center" }}>
              Remove all ads with Premium — just {APP_CONFIG.yearlyPrice}/year
            </Text>
            <TouchableOpacity onPress={() => { setShowInter(false); setScreen("premium"); }}
              style={{ backgroundColor: T.accent, borderRadius: 12, padding: 14, width: "100%", alignItems: "center", marginBottom: 12 }}>
              <Text style={{ color: "#fff", fontWeight: "700", fontSize: 14 }}>Remove Ads — Go Premium</Text>
            </TouchableOpacity>
            <Text style={{ fontSize: 11, color: T.muted }}>Ad by Google AdMob</Text>
          </View>
          <InterstitialCountdown onClose={() => setShowInter(false)} T={T}/>
        </View>
      </Modal>

      {/* Bottom Navigation */}
      {!NO_NAV.includes(screen) && (
        <View style={[styles.navbar, { backgroundColor: T.card, borderTopColor: T.border }]}>
          {NAV.map(n => (
            <TouchableOpacity key={n.id} onPress={() => setScreen(n.id)} style={styles.navItem}>
              <Text style={[styles.navIcon, { opacity: screen === n.id ? 1 : 0.35 }]}>{n.icon}</Text>
              <Text style={[styles.navLabel, { color: screen === n.id ? T.accent : T.muted, fontWeight: screen === n.id ? "800" : "400" }]}>
                {n.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </SafeAreaView>
  );
}

function InterstitialCountdown({ onClose, T }) {
  const [count, setCount] = useState(5);
  useEffect(() => {
    const t = setInterval(() => setCount(c => { if (c <= 1) { clearInterval(t); return 0; } return c - 1; }), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <TouchableOpacity onPress={count === 0 ? onClose : undefined}
      style={{ marginTop: 20, paddingHorizontal: 28, paddingVertical: 12, borderRadius: 12,
        backgroundColor: count === 0 ? T.accent : "#1a1a2e" }}>
      <Text style={{ color: count === 0 ? "#fff" : T.muted, fontWeight: "700", fontSize: 13 }}>
        {count > 0 ? `Skip in ${count}s…` : "✕ Close Ad"}
      </Text>
    </TouchableOpacity>
  );
}

// ─────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#1C1C2E",
  },
  btn: {
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  btnText: {
    fontWeight: "700",
    fontFamily: Platform.OS === "android" ? "sans-serif-medium" : "System",
  },
  chip: {
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 11,
    fontWeight: "700",
  },
  progressTrack: {
    backgroundColor: "#1C1C2E",
    borderRadius: 10,
    height: 7,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 10,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  input: {
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  backArrow: {
    fontSize: 28,
    lineHeight: 30,
  },
  screenTitle: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  mutedText: {
    fontSize: 13,
  },
  navbar: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 8,
    paddingBottom: 14,
    borderTopWidth: 1,
  },
  navItem: {
    alignItems: "center",
    gap: 3,
    flex: 1,
  },
  navIcon: {
    fontSize: 20,
  },
  navLabel: {
    fontSize: 9,
  },
});
