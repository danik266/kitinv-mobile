import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, Pressable, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { SymbolView } from '@/components/ui/SymbolView';
import { Camera } from 'expo-camera';
import { Brand, Colors } from '@/constants/theme';
import { API_BASE_URL, WS_BASE_URL } from '@/lib/api';
import { useAccessibility } from '@/context/AccessibilityContext';

interface VideoCallProps {
  sessionId: number;
  role: 'user' | 'volunteer';
  type: 'navigation-sessions' | 'video-calls';
  token?: string;
  onEnd: () => void;
  title: string;
}

export function VideoCallView({ sessionId, role, type, token, onEnd, title }: VideoCallProps) {
  const { speak } = useAccessibility();
  const [status, setStatus] = useState<'connecting' | 'waiting' | 'connected' | 'ended'>('connecting');
  const webViewRef = useRef<WebView>(null);

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0">
      <style>
        body, html { margin: 0; padding: 0; width: 100%; height: 100%; background: #000; overflow: hidden; }
        #remoteVideo { width: 100%; height: 100%; object-fit: cover; }
        #localVideo { 
          position: absolute; bottom: 20px; right: 20px; 
          width: 120px; height: 180px; 
          border-radius: 12px; border: 2px solid #FFF; 
          object-fit: cover; background: #222;
          z-index: 10;
        }
        .status { 
          position: absolute; top: 20px; left: 0; right: 0; 
          color: white; text-align: center; font-family: sans-serif; 
          font-size: 11px; text-shadow: 0 1px 4px rgba(0,0,0,0.5);
          z-index: 5; background: rgba(0,0,0,0.3); padding: 4px;
        }
        .flip-btn {
          position: absolute; bottom: 210px; right: 20px;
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
      <div id="status" class="status">Инициализация...</div>
      <div class="flip-btn" id="flipBtn" aria-label="Переключить камеру" role="button"><div class="flip-icon"></div></div>
      <video id="remoteVideo" autoplay playsinline webkit-playsinline></video>
      <video id="localVideo" autoplay playsinline webkit-playsinline muted></video>

      <script>
        const sessionId = ${sessionId};
        const role = "${role}";
        const sessionType = "${type}";
        const token = "${token || ''}";
        const wsBaseUrl = "${WS_BASE_URL}";

        const statusEl = document.getElementById('status');
        const remoteVideo = document.getElementById('remoteVideo');
        const localVideo = document.getElementById('localVideo');
        const flipBtn = document.getElementById('flipBtn');

        let socket;
        let peer;
        let stream;
        let currentFacingMode = role === 'user' ? (sessionType === 'navigation-sessions' ? 'environment' : 'user') : 'user';

        function log(msg) {
          statusEl.innerText = msg;
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'log', message: msg }));
        }

        async function startCamera(facingMode) {
          try {
            if (stream) {
              stream.getTracks().forEach(track => track.stop());
            }
            
            const newStream = await navigator.mediaDevices.getUserMedia({ 
              video: { 
                facingMode: facingMode,
                width: { ideal: 480 },
                height: { ideal: 640 }
              }, 
              audio: true 
            });
            
            stream = newStream;
            localVideo.srcObject = stream;
            currentFacingMode = facingMode;

            if (peer) {
              const videoTrack = stream.getVideoTracks()[0];
              const sender = peer.getSenders().find(s => s.track.kind === 'video');
              if (sender) {
                sender.replaceTrack(videoTrack);
              }
            }
          } catch (err) {
            log('Ошибка камеры');
          }
        }

        async function init() {
          try {
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
               throw new Error('WebRTC не поддерживается');
            }

            await startCamera(currentFacingMode);

            const wsUrl = \`\${wsBaseUrl}/ws/\${sessionType}/\${sessionId}?role=\${role}\${token ? '&token=' + encodeURIComponent(token) : ''}\`;
            socket = new WebSocket(wsUrl);

            socket.onopen = () => {
              window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'status', status: role === 'user' ? 'waiting' : 'connecting' }));
            };

            socket.onmessage = async (event) => {
              const payload = JSON.parse(event.data);
              
              if (payload.type === 'volunteer_joined' && role === 'user') {
                createPeer();
                
                const offer = await peer.createOffer();
                await peer.setLocalDescription(offer);
                
                let gatheringDone = false;
                peer.onicegatheringstatechange = () => {
                   if (peer.iceGatheringState === 'complete' && !gatheringDone) {
                      gatheringDone = true;
                      socket.send(JSON.stringify({ type: 'signal', signal: { kind: 'offer', description: peer.localDescription } }));
                   }
                };

                setTimeout(() => {
                  if (!gatheringDone) {
                    gatheringDone = true;
                    socket.send(JSON.stringify({ type: 'signal', signal: { kind: 'offer', description: peer.localDescription } }));
                  }
                }, 1500);
              }

              if (payload.type === 'signal') {
                const signal = payload.signal;
                if (signal.kind === 'offer' && role === 'volunteer') {
                  createPeer();
                  await peer.setRemoteDescription(signal.description);
                  const answer = await peer.createAnswer();
                  await peer.setLocalDescription(answer);
                  socket.send(JSON.stringify({ type: 'signal', signal: { kind: 'answer', description: answer } }));
                } else if (signal.kind === 'answer' && peer) {
                  await peer.setRemoteDescription(signal.description);
                } else if (signal.kind === 'candidate' && peer) {
                  peer.addIceCandidate(new RTCIceCandidate(signal.candidate)).catch(e => {});
                }
              }

              if (payload.type === 'ended') {
                window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'end' }));
              }
            };

            socket.onclose = () => {
              window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'end' }));
            };

          } catch (err) {
            log('Ошибка инициализации');
          }
        }

        flipBtn.onclick = () => {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'speak', message: 'Переключение камеры' }));
          const next = currentFacingMode === 'user' ? 'environment' : 'user';
          startCamera(next);
        };

        function createPeer() {
          peer = new RTCPeerConnection({ 
            iceServers: [
              { urls: 'stun:stun.l.google.com:19302' },
              { urls: 'stun:stun1.l.google.com:19302' },
              { urls: 'stun:global.stun.twilio.com:3478' }
            ],
            iceCandidatePoolSize: 10
          });
          
          if (stream) {
            stream.getTracks().forEach(track => peer.addTrack(track, stream));
          }

          peer.ontrack = (e) => {
            window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'status', status: 'connected' }));
          };

          peer.onicecandidate = (e) => {
            if (e.candidate && socket.readyState === WebSocket.OPEN) {
              socket.send(JSON.stringify({ type: 'signal', signal: { kind: 'candidate', candidate: e.candidate.toJSON() } }));
            }
          };
          
          peer.oniceconnectionstatechange = () => {
            if (peer.iceConnectionState === 'connected' || peer.iceConnectionState === 'completed') {
               window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'status', status: 'connected' }));
            }
          };
        }

        init();

        window.addEventListener('message', (e) => {
          if (e.data === 'end') {
            if (socket) { socket.close(); }
            if (peer) peer.close();
            if (stream) stream.getTracks().forEach(t => t.stop());
          }
        });
      </script>
    </body>
    </html>
  `;

  useEffect(() => {
    (async () => {
      await Camera.requestCameraPermissionsAsync();
    })();
  }, []);

  useEffect(() => {
    if (status === 'connected') speak('Звонок установлен');
    else if (status === 'waiting') speak('Ожидание волонтера');
  }, [status]);

  const handleMessage = (event: any) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'status') setStatus(data.status);
      if (data.type === 'end') onEnd();
      if (data.type === 'speak') speak(data.message);
      if (data.type === 'log') console.log('[WebView Log]', data.message);
    } catch (e) {}
  };

  const endCall = () => {
    speak('Завершение звонка');
    webViewRef.current?.postMessage('end');
    setTimeout(onEnd, 300);
  };

  return (
    <View style={StyleSheet.absoluteFill}>
      <WebView
        ref={webViewRef}
        originWhitelist={['*']}
        source={{ html: htmlContent, baseUrl: 'https://almaty.endfieldhq.com' }}
        style={styles.webView}
        userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1"
        mediaPlaybackRequiresUserAction={false}
        allowsInlineMediaPlayback={true}
        onMessage={handleMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        // @ts-ignore
        onPermissionRequest={(event: any) => {
          event.grant(event.resources);
        }}
        mixedContentMode="always"
      />
      
      <SafeAreaView style={styles.overlay}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>{title}</Text>
            <Text style={styles.statusText}>
              {status === 'connecting' && 'Подключение...'}
              {status === 'waiting' && 'Ожидание волонтера...'}
              {status === 'connected' && 'В эфире'}
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Pressable style={styles.endBtn} onPress={endCall}>
            <SymbolView name="phone.down.fill" size={28} tintColor="#FFF" />
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  webView: { flex: 1, backgroundColor: '#000' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    padding: 20,
    pointerEvents: 'box-none',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    pointerEvents: 'none',
  },
  title: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '800',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  statusText: {
    color: Brand.primaryLight,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  endBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
});
