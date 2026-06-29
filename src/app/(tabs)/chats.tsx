import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  KeyboardAvoidingView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from '@/components/ui/SymbolView';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { BottomTabInset, Brand, BorderRadius, Colors, Spacing } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';
import { API_BASE_URL, WS_BASE_URL } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { VideoCallView } from '@/components/VideoCallView';
import { VideoCallService } from '@/lib/videoCallService';

interface ChatMessage {
  id: number;
  request_id: number;
  sender: 'user' | 'volunteer';
  message: string;
  created_at: string;
}

interface Volunteer {
  id: number;
  email: string;
  name: string;
  created_at: string;
}

interface HelpRequest {
  id: number;
  volunteer_id: number;
  requester_name: string;
  requester_conditions: string;
  request_type: 'message' | 'video';
  status: string;
  created_at: string;
  messages: ChatMessage[];
  volunteer?: Volunteer;
}

interface NavigationSession {
  id: number;
  destination_name: string;
  requester_conditions: string;
}

function timeLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

export default function ChatsScreen() {
  const insets = useSafeAreaInsets();
  const { handlePress, fontSizeMultiplier, speak, userRole, getFontFamily, colors } = useAccessibility();
  const { token, user } = useAuth();
  
  const isVolunteer = userRole === 'volunteer';

  const [view, setView] = useState<'list' | 'chat'>('list');
  const [activeRequest, setActiveRequest] = useState<HelpRequest | null>(null);
  const [requests, setRequests] = useState<HelpRequest[]>([]);
  
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [navigationSessions, setNavigationSessions] = useState<NavigationSession[]>([]);
  const [assignedCalls, setAssignedCalls] = useState<any[]>([]);
  const [activeCall, setActiveCall] = useState<{ id: number; title: string; role: 'user' | 'volunteer'; type: 'navigation-sessions' | 'video-calls' } | null>(null);

  const socketRef = useRef<WebSocket | null>(null);

  // === VOLUNTEER: Load requests ===
  const loadRequests = useCallback(async () => {
    if (!token || !isVolunteer) return;
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/volunteer/help-requests`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) {
        setRequests(data.requests || []);
      }
    } catch (e) {
      console.warn('Failed to load requests:', e);
    } finally {
      setIsLoading(false);
    }
  }, [token, isVolunteer]);

  // === STUDENT: Load my old requests ===
  const loadStudentRequests = useCallback(async () => {
    if (isVolunteer) return;
    try {
      const savedStr = await AsyncStorage.getItem('@samga_my_requests');
      if (savedStr) {
        const savedIds = JSON.parse(savedStr) as number[];
        const reqs = [];
        for (const id of savedIds) {
          const res = await fetch(`${API_BASE_URL}/api/help-requests/${id}`);
          if (res.ok) {
            const data = await res.json();
            reqs.push(data.request);
          }
        }
        setRequests(reqs);
      }
    } catch (e) {
      console.warn(e);
    }
  }, [isVolunteer]);

  const loadNavigationSessions = useCallback(async () => {
    if (!token || !isVolunteer) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/navigation-sessions`);
      const data = await response.json();
      if (response.ok) {
        setNavigationSessions(data.sessions || []);
      }
    } catch (e) {
      console.warn('Failed to load navigation sessions:', e);
    }
  }, [token, isVolunteer]);

  useEffect(() => {
    if (isVolunteer) {
      loadRequests();
      loadNavigationSessions();
      
      const interval = setInterval(async () => {
        loadNavigationSessions();
        try {
          const calls = await VideoCallService.getAssignedVideoCalls();
          if (calls && calls.sessions) {
            setAssignedCalls(calls.sessions.filter((s: any) => s.status === 'waiting'));
          }
        } catch(e) {}
      }, 5000);
      return () => clearInterval(interval);
    } else {
      loadStudentRequests();
    }
  }, [isVolunteer, loadRequests, loadStudentRequests, loadNavigationSessions]);

  // === WebSocket connection ===
  useEffect(() => {
    socketRef.current?.close();
    socketRef.current = null;

    if (!activeRequest) return;

    let wsUrl = '';
    if (isVolunteer) {
      wsUrl = `${WS_BASE_URL}/ws/help-requests/${activeRequest.id}?sender=volunteer&token=${encodeURIComponent(token || '')}`;
    } else {
      wsUrl = `${WS_BASE_URL}/ws/help-requests/${activeRequest.id}?sender=user`;
    }

    const socket = new WebSocket(wsUrl);
    socketRef.current = socket;

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'message') {
          setActiveRequest((current) => {
            if (!current || current.id !== data.message.request_id) return current;
            if ((current.messages || []).some((m) => m.id === data.message.id)) return current;
            return { ...current, messages: [...(current.messages || []), data.message] };
          });
          setRequests((currents) => currents.map((req) => {
            if (req.id !== data.message.request_id) return req;
            if ((req.messages || []).some((m) => m.id === data.message.id)) return req;
            return { ...req, messages: [...(req.messages || []), data.message], status: 'active' };
          }));
        }
      } catch (e) {}
    };

    return () => socket.close();
  }, [activeRequest?.id, isVolunteer, token]);

  const saveStudentRequestId = async (id: number) => {
    try {
      const savedStr = await AsyncStorage.getItem('@samga_my_requests');
      let savedIds = savedStr ? JSON.parse(savedStr) as number[] : [];
      if (!savedIds.includes(id)) {
        savedIds = [id, ...savedIds];
        await AsyncStorage.setItem('@samga_my_requests', JSON.stringify(savedIds));
      }
    } catch (e) {}
  };

  const findVolunteer = async (mode: 'message' | 'video' = 'message') => {
    setIsLoading(true);
    speak(mode === 'video' ? 'Ищу волонтера для видеосвязи...' : 'Ищу свободного волонтёра для чата...');
    
    try {
      if (mode === 'video') {
        const data = await VideoCallService.createRandomVideoCall();
        setActiveCall({
          id: data.session.id,
          title: `Видеочат #${data.session.id}`,
          role: 'user',
          type: 'video-calls'
        });
        speak(`Видеозвонок начат с волонтером ${data.volunteer.name}`);
        return;
      }

      // Random Chat logic
      const data = await VideoCallService.createRandomChat('Здравствуйте, мне нужна помощь.');
      const newReq = { ...data.request, volunteer: data.volunteer };
      await saveStudentRequestId(data.request.id);
      setActiveRequest(newReq);
      setRequests(prev => [newReq, ...prev]);
      setView('chat');
      speak(`Чат открыт с волонтером ${data.volunteer.name}`);
      
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Ошибка';
      if (msg.includes('no online volunteers')) {
        Alert.alert('Ой', 'Сейчас нет свободных волонтёров в сети. Попробуйте позже.');
      } else {
        Alert.alert('Ошибка', 'Не удалось связаться с сервером');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const startNewChat = async (volunteer: Volunteer, type: 'message' | 'video' = 'message') => {
    try {
      const profileStr = await AsyncStorage.getItem('@samga_user_profile');
      let conditions = 'Не указано';
      if (profileStr) {
        const p = JSON.parse(profileStr);
        conditions = `Категория: ${p.disability_type?.join(', ')}. Адаптация: ${p.interface_need?.join(', ')}`;
      }

      const response = await fetch(`${API_BASE_URL}/api/help-requests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          volunteer_id: volunteer.id,
          requester_name: 'Пользователь мобильного приложения',
          requester_conditions: conditions,
          request_type: type,
          message: 'Здравствуйте, мне нужна помощь.',
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      const newReq = { ...data.request, volunteer };
      await saveStudentRequestId(data.request.id);
      setActiveRequest(newReq);
      
      // Update local requests list
      setRequests(prev => [ newReq, ...prev ]);

      if (type === 'video') {
        makeCall('video', newReq);
      } else {
        setView('chat');
        speak('Чат создан');
      }
    } catch (e) {
      Alert.alert('Ошибка', 'Не удалось начать чат');
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim() || !activeRequest) return;
    const text = inputText.trim();
    setInputText('');

    try {
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({ message: text }));
        speak('Сообщение отправлено');
        return;
      }

      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (isVolunteer && token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const endpoint = isVolunteer 
        ? `/api/volunteer/help-requests/${activeRequest.id}/messages`
        : `/api/help-requests/${activeRequest.id}/messages`;

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ message: text }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setActiveRequest((current) => current ? { ...current, messages: [...(current.messages || []), data.message] } : current);
      speak('Сообщение отправлено');
    } catch (e) {
      setInputText(text);
      Alert.alert('Ошибка отправки');
    }
  };

  const makeCall = async (type: 'audio' | 'video', reqOverride?: HelpRequest) => {
    const req = reqOverride || activeRequest;
    if (!req) return;
    const title = isVolunteer ? req.requester_name : (req.volunteer?.name || req.volunteer?.email || 'Волонтёр');
    
    if (type === 'video') {
      try {
        const response = await fetch(`${API_BASE_URL}/api/navigation-sessions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            destination_name: `Вызов: ${title}`,
            destination_address: '',
            requester_conditions: req.requester_conditions || 'Не указано',
          }),
        });
        const data = await response.json();
        if (response.ok) {
          setActiveCall({ 
            id: data.session.id, 
            title: title, 
            role: isVolunteer ? 'volunteer' : 'user',
            type: 'navigation-sessions'
          });
          speak(`Начинаю видеовызов ${title}`);
        } else {
          Alert.alert('Ошибка', data.error || 'Не удалось начать вызов');
        }
      } catch (e) {
        Alert.alert('Ошибка', 'Проверьте соединение с сервером');
      }
    } else {
      speak(`Аудио звонок пока не поддерживается`);
      Alert.alert('Уведомление', 'Аудиозвонки будут доступны в следующем обновлении. Используйте видеосвязь.');
    }
  };

  // ── РЕНДЕРИНГ ──
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Экран Чата */}
      {view === 'chat' && activeRequest ? (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <LinearGradient colors={Brand.gradient} style={[st.chatHeader, { paddingTop: insets.top + 8 }]}>
            <Pressable 
              style={st.backBtn} 
              onPress={() => handlePress('chat-back', () => {
                setView('list'); 
                setActiveRequest(null);
              }, 'Кнопка Назад к списку чатов')}
            >
              <SymbolView name="chevron.left" size={20} tintColor="#FFF" weight="bold" />
            </Pressable>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={[st.chatName, { fontSize: 17 * fontSizeMultiplier, fontFamily: getFontFamily('headBold') }]} numberOfLines={1}>
                {isVolunteer ? activeRequest.requester_name : (activeRequest.volunteer?.name || activeRequest.volunteer?.email || 'Волонтёр')}
              </Text>
              <Text style={[st.chatStatus, { fontFamily: getFontFamily('sansMedium') }]} numberOfLines={1}>
                {isVolunteer ? activeRequest.requester_conditions : 'На связи'}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
               <Pressable 
                 style={st.callBtn} 
                 onPress={() => handlePress('chat-call-video', () => makeCall('video'), 'Кнопка Видеозвонок')}
               >
                 <SymbolView name="video.fill" size={18} tintColor="#FFF" />
               </Pressable>
            </View>
          </LinearGradient>

          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, gap: 8, paddingBottom: 20 }}>
            {(activeRequest.messages || []).map(msg => {
              const isMe = (isVolunteer && msg.sender === 'volunteer') || (!isVolunteer && msg.sender === 'user');
              return (
                <View key={msg.id} style={[st.msgRow, isMe && st.msgRowMe]}>
                  <View style={[st.msgBubble, isMe ? st.msgBubbleMe : st.msgBubbleOther]}>
                    <Text style={[st.msgText, { fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sans') }, isMe && { color: '#FFF' }]}>{msg.message}</Text>
                    <Text style={[st.msgTime, { fontFamily: getFontFamily('sansSemiBold') }, isMe && { color: 'rgba(255,255,255,0.6)' }]}>{timeLabel(msg.created_at)}</Text>
                  </View>
                </View>
              );
            })}
          </ScrollView>

          <View style={[st.inputBar, { paddingBottom: insets.bottom + 8 }]}>
            <TextInput
              style={[st.input, { fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}
              placeholder="Сообщение..."
              placeholderTextColor="#999"
              value={inputText}
              onChangeText={setInputText}
              returnKeyType="send"
              onSubmitEditing={sendMessage}
            />
             <Pressable 
               style={st.sendBtn} 
               onPress={() => handlePress('chat-send', sendMessage, 'Кнопка Отправить сообщение')}
             >
               <SymbolView name="arrow.up.circle.fill" size={34} tintColor={Brand.primary} />
             </Pressable>
          </View>
        </KeyboardAvoidingView>
      ) : (
        /* Основной список чатов */
        <View style={{ flex: 1 }}>
          <View style={{ paddingTop: insets.top + 16, paddingHorizontal: Spacing.four, marginBottom: 20 }}>
            {isVolunteer && (navigationSessions.length > 0 || assignedCalls.length > 0) && (
              <View style={{ marginBottom: 20, backgroundColor: Brand.primaryFaded15, borderRadius: 20, padding: 16 }}>
                <Text style={{ fontSize: 14, fontFamily: getFontFamily('headExtraBold'), color: Brand.primary, textTransform: 'uppercase', marginBottom: 12 }}>Входящие вызовы</Text>
                
                {navigationSessions.map(session => (
                  <Pressable
                    key={`nav-${session.id}`}
                    style={{ backgroundColor: '#FFF', padding: 14, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}
                     onPress={() => handlePress(`nav-sess-${session.id}`, () => {
                       setActiveCall({ id: session.id, title: session.destination_name, role: 'volunteer', type: 'navigation-sessions' });
                     }, `Входящий вызов: ${session.destination_name}. Нажмите чтобы ответить.`)}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 16, fontFamily: getFontFamily('sansBold'), color: Colors.light.text }}>{session.destination_name}</Text>
                      <Text style={{ fontSize: 12, fontFamily: getFontFamily('sansMedium'), color: Colors.light.textSecondary }}>{session.requester_conditions}</Text>
                    </View>
                    <SymbolView name="figure.walk.circle.fill" size={24} tintColor={Brand.primary} />
                  </Pressable>
                ))}

                {assignedCalls.map(call => (
                  <Pressable
                    key={`call-${call.id}`}
                    style={{ backgroundColor: '#FFF', padding: 14, borderRadius: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}
                     onPress={() => handlePress(`call-sess-${call.id}`, () => {
                       setActiveCall({ id: call.id, title: 'Видеочат', role: 'volunteer', type: 'video-calls' });
                     }, 'Входящий видеозвонок. Нажмите чтобы ответить.')}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 16, fontFamily: getFontFamily('sansBold'), color: Colors.light.text }}>Видеозвонок</Text>
                      <Text style={{ fontSize: 12, fontFamily: getFontFamily('sansMedium'), color: Colors.light.textSecondary }}>Случайный звонок из Сообщества</Text>
                    </View>
                    <SymbolView name="video.fill" size={24} tintColor="#FF3B30" />
                  </Pressable>
                ))}
              </View>
            )}

            <Text style={{ fontSize: 32 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold'), color: colors.text, letterSpacing: -1 }}>
              {isVolunteer ? 'Входящие заявки' : 'Мои чаты'}
            </Text>
            <Text style={{ fontSize: 15 * fontSizeMultiplier, color: colors.textSecondary, fontFamily: getFontFamily('sansSemiBold'), marginTop: 4 }}>
              {isVolunteer ? 'От студентов' : 'История обращений'}
            </Text>
          </View>

          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: Spacing.four, paddingBottom: BottomTabInset + 20, gap: 10 }}>
            {!isVolunteer && (
              <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
                <Pressable
                  style={({ pressed }) => [st.findVolBtnSmall, { flex: 1, transform: [{ scale: pressed ? 0.98 : 1 }] }]}
                  onPress={() => handlePress('find-video', () => findVolunteer('video'), 'Кнопка видеопомощь')}
                  disabled={isLoading}
                >
                   <LinearGradient colors={Brand.gradient} style={st.findVolBtnGradSmall}>
                     <SymbolView name="video.fill" size={16} tintColor="#FFF" />
                     <Text style={{ color: '#FFF', fontSize: 14 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }}>
                       Видеопомощь
                     </Text>
                   </LinearGradient>
                </Pressable>
                <Pressable
                  style={({ pressed }) => [st.findVolBtnSmall, { flex: 1, backgroundColor: 'rgba(0,0,0,0.05)', transform: [{ scale: pressed ? 0.98 : 1 }] }]}
                  onPress={() => handlePress('find-chat', () => findVolunteer('message'), 'Кнопка чат')}
                  disabled={isLoading}
                >
                  <View style={st.findVolBtnGradSmall}>
                    <SymbolView name="message.fill" size={16} tintColor={Brand.primary} />
                    <Text style={{ color: Brand.primary, fontSize: 14 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }}>
                      Чат
                    </Text>
                  </View>
                </Pressable>
              </View>
            )}

            {requests.length === 0 ? (
              <View style={{ padding: 40, alignItems: 'center' }}>
                <SymbolView name="person.2.badge.gearshape.fill" size={64} tintColor={Brand.primary} style={{ opacity: 0.1, marginBottom: 24 }} />
                <Text style={{ color: colors.textSecondary, fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium'), textAlign: 'center' }}>
                  {isVolunteer ? 'Новых заявок пока нет' : 'У вас пока нет активных чатов. Нажмите на кнопки выше, чтобы найти помощь.'}
                </Text>
              </View>
            ) : (
              requests.map(req => {
                const msgs = req.messages || [];
                const lastMsg = msgs[msgs.length - 1];
                const title = isVolunteer ? req.requester_name : (req.volunteer?.name || req.volunteer?.email || `Чат #${req.id}`);
                
                return (
                  <Pressable
                    key={req.id}
                    style={({ pressed }) => [st.contactCard, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}
                    onPress={() => { setActiveRequest(req); setView('chat'); }}
                  >
                    <View style={[st.avatar]}>
                      <Text style={[st.avatarText, { fontFamily: getFontFamily('headExtraBold') }]}>{(title[0] || 'Ч').toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1, gap: 2 }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <Text style={[st.contactName, { fontSize: 16 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]} numberOfLines={1}>{title}</Text>
                        <Text style={{ fontSize: 12, color: colors.textSecondary, fontFamily: getFontFamily('sans') }}>{lastMsg ? timeLabel(lastMsg.created_at) : timeLabel(req.created_at)}</Text>
                      </View>
                      <Text style={{ fontSize: 14 * fontSizeMultiplier, color: '#999', fontFamily: getFontFamily('sansMedium') }} numberOfLines={1}>
                        {lastMsg?.message || (req.request_type === 'video' ? 'Видеопомощь' : 'Чат')}
                      </Text>
                    </View>
                  </Pressable>
                );
              })
            )}
          </ScrollView>
        </View>
      )}

      {activeCall && (
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <VideoCallView
            sessionId={activeCall.id}
            role={activeCall.role}
            type={activeCall.type}
            token={token || undefined}
            title={activeCall.title}
            onEnd={() => {
              setActiveCall(null);
              if (isVolunteer) loadNavigationSessions();
            }}
          />
        </View>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  container: { flex: 1 },
  contactCard: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(0,0,0,0.06)', backgroundColor: '#FFF', gap: 14, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 16 }, android: { elevation: 3 } }) },
  avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: Brand.primaryFaded, justifyContent: 'center', alignItems: 'center' },
  avatarOnline: { borderWidth: 2.5, borderColor: '#34C759' },
  avatarText: { fontSize: 20, color: Brand.primary },
  contactName: { color: '#1A1A1A' },
  findVolBtn: { borderRadius: 24, overflow: 'hidden', width: '100%', maxWidth: 300 },
  findVolBtnGrad: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 18 },
  findVolBtnSmall: { borderRadius: 16, overflow: 'hidden' },
  findVolBtnGradSmall: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12 },
  chatHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingBottom: 14, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  callBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  chatName: { color: '#FFF' },
  chatStatus: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
  msgRow: { flexDirection: 'row' },
  msgRowMe: { justifyContent: 'flex-end' },
  msgBubble: { maxWidth: '80%', padding: 14, borderRadius: 20 },
  msgBubbleOther: { backgroundColor: '#F0F0F5', borderBottomLeftRadius: 4 },
  msgBubbleMe: { backgroundColor: Brand.primary, borderBottomRightRadius: 4 },
  msgText: { color: '#1A1A1A', lineHeight: 22 },
  msgTime: { fontSize: 11, color: '#999', marginTop: 4, alignSelf: 'flex-end' },
  inputBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 8, borderTopWidth: 1, borderColor: '#F0F0F0', gap: 8 },
  input: { flex: 1, backgroundColor: '#F5F5F5', borderRadius: 24, paddingHorizontal: 18, paddingVertical: 12 },
  sendBtn: { padding: 4 },
});
