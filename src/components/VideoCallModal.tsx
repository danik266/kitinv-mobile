import React, { useState, useEffect, useRef } from 'react';
import { Modal, View, Text, StyleSheet, Pressable, ActivityIndicator, Dimensions, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import { SymbolView } from '@/components/ui/SymbolView';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WS_BASE_URL } from '@/lib/api';
import { VideoCallService } from '@/lib/videoCallService';
import { Colors, Brand } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';

const { width, height } = Dimensions.get('window');

interface VideoCallModalProps {
  visible: boolean;
  onClose: () => void;
  role: 'user' | 'volunteer';
  sessionId?: string;
  sessionType?: 'navigation-sessions' | 'video-calls';
}

export function VideoCallModal({ visible, onClose, role, sessionId: initialSessionId, sessionType: initialType = 'video-calls' }: VideoCallModalProps) {
  const insets = useSafeAreaInsets();
  const { speak, isScreenReaderEnabled } = useAccessibility();
  const [sessionId, setSessionId] = useState<string | number | undefined>(initialSessionId);
  const [sessionType, setSessionType] = useState(initialType);
  const [loading, setLoading] = useState(!initialSessionId);
  const [error, setError] = useState<string | null>(null);
  const webViewRef = useRef<WebView>(null);

  useEffect(() => {
    if (initialSessionId) setSessionId(initialSessionId);
    if (initialType) setSessionType(initialType);
  }, [initialSessionId, initialType]);

  useEffect(() => {
    if (visible && !sessionId && role === 'user') {
      startSession();
    }
  }, [visible, sessionId]);

  const startSession = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await VideoCallService.createRandomVideoCall();
      setSessionId(res.session.id);
      setSessionType('video-calls');
    } catch (err) {
      setError('Не удалось найти волонтера. Попробуйте позже.');
    } finally {
      setLoading(false);
    }
  };

  const webrtcHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
      <style>
        body { margin: 0; background: #000; color: #fff; font-family: sans-serif; overflow: hidden; }
        #remoteVideo { width: 100vw; height: 100vh; object-fit: cover; background: #222; }
        #localVideo { 
          position: absolute; bottom: 20px; right: 20px; 
          width: 120px; height: 160px; object-fit: cover; 
          border-radius: 12px; border: 2px solid #fff; z-index: 10;
        }
        #status { position: absolute; top: 20px; left: 20px; z-index: 11; font-size: 11px; background: rgba(0,0,0,0.5); padding: 8px 12px; border-radius: 20px; }
        .flip-btn {
          position: absolute; bottom: 200px; right: 20px;
          width: 44px; height: 44px; border-radius: 22px;
          background: rgba(0,0,0,0.6); color: white;
          display: flex; align-items: center; justify-content: center;
          border: 1px solid rgba(255,255,255,0.3); z-index: 20;
          font-family: sans-serif; cursor: pointer;
        }
        .flip-icon {
          width: 20px; height: 20px; border: 2px solid white;
          border-radius: 50%; border-top-color: transparent;
          position: relative;
        }
        .flip-icon::after {
          content: ""; position: absolute; top: -4px; left: 1px;
          border-left: 5px solid transparent; border-right: 5px solid transparent;
          border-bottom: 7px solid white; transform: rotate(-45deg);
        }
      </style>
    </head>
    <body>
      <div id="status">Подключение...</div>
      <div class="flip-btn" id="flipBtn" aria-label="Переключить камеру" role="button"><div class="flip-icon"></div></div>
      <video id="remoteVideo" autoplay playsinline></video>
      <video id="localVideo" autoplay playsinline muted></video>

      <script>
        const statusEl = document.getElementById('status');
        const localVideo = document.getElementById('localVideo');
        const remoteVideo = document.getElementById('remoteVideo');
        const flipBtn = document.getElementById('flipBtn');
        
        let pc;
        let ws;
        let stream;
        const sessionId = "${sessionId}";
        const role = "${role}";
        const sessionType = "${sessionType}";
        const wsUrl = "${WS_BASE_URL}/ws/" + sessionType + "/" + sessionId + "?role=" + role;
        let currentFacingMode = role === 'user' && sessionType === 'navigation-sessions' ? 'environment' : 'user';

        const config = {
          iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
        };

        async function startCamera(facingMode) {
          try {
            if (stream) stream.getTracks().forEach(t => t.stop());
            stream = await navigator.mediaDevices.getUserMedia({ 
              video: { facingMode: facingMode }, 
              audio: true 
            });
            localVideo.srcObject = stream;
            currentFacingMode = facingMode;

            if (pc) {
              const videoTrack = stream.getVideoTracks()[0];
              const sender = pc.getSenders().find(s => s.track.kind === 'video');
              if (sender) sender.replaceTrack(videoTrack);
            }
          } catch (err) {
            statusEl.innerText = 'Ошибка камеры: ' + err.message;
          }
        }

        async function init() {
          try {
            statusEl.innerText = 'Запуск камеры...';
            await startCamera(currentFacingMode);
            
            ws = new WebSocket(wsUrl);
            
            ws.onopen = () => {
              statusEl.innerText = 'Связь с сервером...';
            };

            ws.onmessage = async (e) => {
              const msg = JSON.parse(e.data);
              
              if (msg.type === 'volunteer_joined' && role === 'user') {
                statusEl.innerText = 'Волонтер подключился...';
                createPeer();
                const offer = await pc.createOffer();
                await pc.setLocalDescription(offer);
                ws.send(JSON.stringify({ type: 'signal', signal: { kind: 'offer', description: offer } }));
              } else if (msg.type === 'signal') {
                const signal = msg.signal;
                if (signal.kind === 'offer' && role === 'volunteer') {
                  createPeer();
                  await pc.setRemoteDescription(signal.description);
                  const answer = await pc.createAnswer();
                  await pc.setLocalDescription(answer);
                  ws.send(JSON.stringify({ type: 'signal', signal: { kind: 'answer', description: answer } }));
                } else if (signal.kind === 'answer') {
                  await pc.setRemoteDescription(signal.description);
                  statusEl.innerText = 'Связь установлена';
                } else if (signal.kind === 'candidate') {
                  if (pc) await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
                }
              } else if (msg.type === 'ended') {
                window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'end' }));
              }
            };

            ws.onclose = () => {
              window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'end' }));
            };

          } catch (err) {
            statusEl.innerText = 'Ошибка: ' + err.message;
          }
        }

        flipBtn.onclick = () => {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'speak', message: 'Переключение камеры' }));
          const next = currentFacingMode === 'user' ? 'environment' : 'user';
          startCamera(next);
        };

        function createPeer() {
          pc = new RTCPeerConnection(config);
          stream.getTracks().forEach(track => pc.addTrack(track, stream));
          
          pc.ontrack = (e) => {
            remoteVideo.srcObject = e.streams[0];
            statusEl.innerText = 'Видео получено';
          };
          
          pc.onicecandidate = (e) => {
            if (e.candidate && ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: 'signal', signal: { kind: 'candidate', candidate: e.candidate.toJSON() } }));
            }
          };
        }

        init();
      </script>
    </body>
    </html>
  `;

  return (
    <Modal visible={visible} animationType="slide" transparent={false}>
      <View style={styles.container}>
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={Brand.primary} />
            <Text style={styles.loadingText}>Ищем свободного волонтера...</Text>
          </View>
        ) : error ? (
          <View style={styles.center}>
            <SymbolView name="exclamationmark.triangle.fill" size={48} tintColor="#FF3B30" />
            <Text style={styles.errorText}>{error}</Text>
            <Pressable 
              style={styles.closeBtn} 
              onPress={() => {
                speak('Закрытие окна');
                onClose();
              }}
            >
              <Text style={styles.closeBtnText}>Закрыть</Text>
            </Pressable>
          </View>
        ) : (
          <View style={{ flex: 1 }}>
            <WebView
              ref={webViewRef}
              source={{ html: webrtcHtml, baseUrl: 'https://localhost' }}
              style={{ flex: 1 }}
              allowsInlineMediaPlayback
              mediaPlaybackRequiresUserAction={false}
              javaScriptEnabled
              onMessage={(e) => {
                const data = JSON.parse(e.nativeEvent.data);
                if (data.type === 'speak') {
                  speak(data.message);
                }
                console.log('WebView Log:', data.message || data.type);
              }}
            />
            
            <View style={[styles.controls, { paddingBottom: insets.bottom + 20 }]}>
              <Pressable 
                style={styles.endCallBtn} 
                onPress={() => {
                  speak('Завершение звонка');
                  onClose();
                }}
              >
                <SymbolView name="phone.down.fill" size={32} tintColor="#FFF" />
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  loadingText: { color: '#FFF', marginTop: 20, fontSize: 16, fontWeight: '600' },
  errorText: { color: '#FFF', marginTop: 16, fontSize: 16, textAlign: 'center', marginBottom: 24 },
  closeBtn: { backgroundColor: Brand.primary, paddingHorizontal: 32, paddingVertical: 12, borderRadius: 12 },
  closeBtnText: { color: '#FFF', fontWeight: '700' },
  controls: { position: 'absolute', bottom: 0, left: 0, right: 0, alignItems: 'center', zIndex: 20 },
  endCallBtn: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#FF3B30', justifyContent: 'center', alignItems: 'center' },
});
