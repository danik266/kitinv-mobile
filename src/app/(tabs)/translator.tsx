import React, { useRef, useState, useCallback, useEffect } from 'react';
import {
  View, Text, StyleSheet, Pressable, ScrollView, Animated,
  Dimensions, Modal, TextInput, KeyboardAvoidingView, Platform, Alert,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { SymbolView } from 'expo-symbols';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from 'react-i18next';
import { Brand } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';
import { LangToggle } from '@/components/LangToggle';
import { HAND_GLB_B64 } from '@/lib/handModelBase64';
import {
  recognizeGesture, GestureStabilizer, getAllGestures,
  textToGestures, DEMO_SENTENCES, GestureEntry,
} from '@/lib/gestureRecognizer';

const { width: SW } = Dimensions.get('window');

// Reference styles
const rs = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#F2F2F7' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, paddingBottom: 8 },
  title: { fontSize: 24 },
  closeBtn: { padding: 4 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 24, marginBottom: 12, paddingHorizontal: 4 },
  sectionTitle: { fontSize: 18 },
  wordCard: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4 },
  wordValue: { fontSize: 20, color: Brand.primary, marginBottom: 4 },
  wordDesc: { fontSize: 14, color: '#666' },
  letterGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  letterCard: { width: (SW - 48) / 3, backgroundColor: '#FFF', borderRadius: 14, padding: 12, alignItems: 'center', gap: 4,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4 },
  letterCardFlip: { borderWidth: 1.5, borderColor: '#FF9500', borderStyle: 'dashed' },
  letterBig: { fontSize: 32, color: Brand.primary },
  letterDesc: { fontSize: 10, color: '#888', textAlign: 'center', lineHeight: 14 },
  sentCard: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 10 },
  sentTitle: { fontSize: 20, color: Brand.primary },
  sentSub: { fontSize: 12, color: '#888', marginBottom: 12 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  stepBadge: { width: 26, height: 26, borderRadius: 13, backgroundColor: Brand.primaryFaded,
    justifyContent: 'center', alignItems: 'center' },
  stepNum: { fontSize: 13, color: Brand.primary },
  stepGesture: { fontSize: 15 },
  stepHint: { fontSize: 12, color: '#888', marginTop: 1 },
});

// Camera styles
const cs = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#000' },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 10 },
  iconBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center', alignItems: 'center' },
  crossWrap: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center' },
  cross: { width: SW * 0.65, height: SW * 0.65, position: 'relative' },
  corner: { position: 'absolute', width: 36, height: 36, borderColor: '#FFF' },
  cTL: { borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 16, top: 0, left: 0 },
  cTR: { borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 16, top: 0, right: 0 },
  cBL: { borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 16, bottom: 0, left: 0 },
  cBR: { borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 16, bottom: 0, right: 0 },
  bottom: { position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20 },
  typeTxt: { color: 'rgba(255,255,255,0.5)', fontSize: 12, fontWeight: '700', textAlign: 'center', marginBottom: 4 },
  gestureBox: { alignItems: 'center', marginBottom: 16 },
  gestureTxt: { color: '#FFF', fontSize: 56, fontWeight: '900' },
  sentBox: { backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 18, padding: 16, marginBottom: 16 },
  sentTxt: { color: '#FFF', fontSize: 20, fontWeight: '600' },
  actRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 24 },
  actBtn: { alignItems: 'center', gap: 6 },
  actLbl: { color: '#FFF', fontSize: 11, fontWeight: '700' },
});

// Idle styles
const idles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#F2F2F7' },
  header: { padding: 20, paddingBottom: 28, borderBottomLeftRadius: 30, borderBottomRightRadius: 30 },
  title: { color: '#FFF', fontSize: 32 },
  sub: { color: 'rgba(255,255,255,0.7)', fontSize: 14 },
  content: { padding: 20, gap: 12, paddingBottom: 120 },
  card: { backgroundColor: '#FFF', padding: 18, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 10 },
  cardIcon: { width: 56, height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  cardTitle: { fontSize: 17 },
  cardDesc: { fontSize: 13, color: '#888', marginTop: 2 },
});

// Text-to-gesture styles
const ts = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#F2F2F7' },
  header: { paddingBottom: 16, borderBottomLeftRadius: 24, borderBottomRightRadius: 24 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  backBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center' },
  headerTitle: { color: '#FFF', fontSize: 20, fontWeight: '800' },
  inputRow: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 10 },
  input: { flex: 1, backgroundColor: '#FFF', borderRadius: 16, padding: 16, fontSize: 17, fontWeight: '600',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8 },
  convertBtn: { padding: 4 },
  playRow: { paddingHorizontal: 16 },
  playBtn: { backgroundColor: Brand.primary, borderRadius: 14, padding: 14, flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center', gap: 8 },
  playTxt: { color: '#FFF', fontSize: 15, fontWeight: '700' },
  hint: { alignItems: 'center', paddingTop: 60, gap: 16 },
  hintTxt: { fontSize: 16, color: '#BBB', textAlign: 'center', lineHeight: 24 },
  stepCard: { backgroundColor: '#FFF', borderRadius: 16, padding: 16, marginBottom: 8, flexDirection: 'row',
    alignItems: 'center', gap: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.04, shadowRadius: 4 },
  stepCardActive: { backgroundColor: Brand.primary,
    shadowColor: Brand.primary, shadowOpacity: 0.3, shadowRadius: 12 },
  stepCardMissing: { opacity: 0.4 },
  stepChar: { fontSize: 22, fontWeight: '900', color: Brand.primary, minWidth: 40, textAlign: 'center' },
  stepCharActive: { color: '#FFF' },
  stepDesc: { fontSize: 14, color: '#666', flex: 1 },
  stepDescActive: { color: 'rgba(255,255,255,0.85)' },
});

/* ── MediaPipe WebView ── */
const HTML = `<!DOCTYPE html><html><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js" crossorigin="anonymous"></script>
<script src="https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js" crossorigin="anonymous"></script>
<style>body{margin:0;overflow:hidden;background:#000;width:100vw;height:100vh}
video{position:absolute;width:100%;height:100%;object-fit:cover;transform:scaleX(-1)}</style>
</head><body><video id="v" playsinline></video><script>
const v=document.getElementById('v');let lt=0;
function onR(r){if(r.multiHandLandmarks&&r.multiHandLandmarks.length>0){const n=Date.now();
if(n-lt>500){window.ReactNativeWebView?.postMessage(JSON.stringify(r.multiHandLandmarks[0]));lt=n;}}}
const h=new Hands({locateFile:f=>'https://cdn.jsdelivr.net/npm/@mediapipe/hands/'+f});
const h=new Hands({locateFile:f=>'https://cdn.jsdelivr.net/npm/@mediapipe/hands/'+f});
h.setOptions({maxNumHands:1,modelComplexity:1,minDetectionConfidence:0.7,minTrackingConfidence:0.6});
h.onResults(onR);
new Camera(v,{onFrame:async()=>{await h.send({image:v})},width:640,height:480}).start();
</script></body></html>`;

/* ── 3D Hand Viewer (Three.js with GLTF) ── */
const HAND_3D_HTML = `<!DOCTYPE html><html><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<script src="https://cdn.jsdelivr.net/npm/three@0.140.0/build/three.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.140.0/examples/js/loaders/GLTFLoader.js"></script>
<style>body{margin:0;overflow:hidden;background:transparent;}</style>
</head><body>
<div id="debug" style="position:absolute;top:10px;left:10px;color:#f00;font-family:monospace;font-size:14px;z-index:99;background:rgba(0,0,0,0.5);padding:4px;">Loading...</div>
<script>
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth/window.innerHeight, 0.1, 100);
camera.position.set(0, 0, 30);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputEncoding = THREE.sRGBEncoding;
document.body.appendChild(renderer.domElement);

const light = new THREE.DirectionalLight(0xffffff, 1.2); light.position.set(5, 10, 10); scene.add(light);
const fLight = new THREE.DirectionalLight(0xffeedd, 0.6); fLight.position.set(-5, 0, 5); scene.add(fLight);
const rLight = new THREE.DirectionalLight(0xddeeff, 0.8); rLight.position.set(0, 5, -10); scene.add(rLight);
scene.add(new THREE.AmbientLight(0x606060));

let handRoot = null;
const fingerBones = [[], [], [], [], []]; // thumb, index, middle, ring, pinky
let initialRots = null;

const loader = new THREE.GLTFLoader();
const b64 = "__B64__";
const binaryString = window.atob(b64);
const len = binaryString.length;
const bytes = new Uint8Array(len);
for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);

loader.parse(bytes.buffer, '', (gltf) => {
  handRoot = gltf.scene;
  
  // Center and scale
  const box = new THREE.Box3().setFromObject(handRoot);
  const size = box.getSize(new THREE.Vector3()).length();
  const center = box.getCenter(new THREE.Vector3());
  handRoot.position.x += (handRoot.position.x - center.x);
  handRoot.position.y += (handRoot.position.y - center.y);
  handRoot.position.z += (handRoot.position.z - center.z);
  
  camera.position.z = size * 1.5;
  scene.add(handRoot);
  
  const findBones = (keyword) => {
    const arr = [];
    handRoot.traverse(c => {
      if (c.name.toLowerCase().includes(keyword)) arr.push(c);
    });
    return arr.sort((a,b) => a.name.localeCompare(b.name)).slice(0, 3);
  };
  
  fingerBones[0] = findBones('thumb');
  fingerBones[1] = findBones('index');
  fingerBones[2] = findBones('middle');
  fingerBones[3] = findBones('ring');
  fingerBones[4] = findBones('pinky');
  
  const names = [];
  fingerBones[0].forEach(b => names.push(b ? b.name : 'null'));
  // Hide debug div
  document.getElementById('debug').style.display = 'none';
});

let tF = [1,1,1,1,1], tP = true;
window.updateGesture = function(key, palm) {
  tF = key.split('').map(Number);
  tP = palm;
};

function anim() {
  requestAnimationFrame(anim);
  if (handRoot && fingerBones[0][0]) {
    if (!initialRots) initialRots = fingerBones.map(fb => fb.map(b => b ? b.rotation.clone() : new THREE.Euler()));
    
    // Rotate root
    const baseY = 0; 
    const targetY = tP ? baseY : baseY + Math.PI;
    handRoot.rotation.y += (targetY - handRoot.rotation.y) * 0.15;
    
    fingerBones.forEach((fb, i) => {
      const s = tF[i] === 1;
      fb.forEach((b, j) => {
        if (!b) return;
        const init = initialRots[i][j];
        
        // Когда мы тестировали ось X, у нас был баг с перезагрузкой 3D-движка.
        // На самом деле X - это правильная ось для сгибания в Blender моделях!
        let curl = s ? 0 : (j===0 ? 0.4 : 1.4); 
        
        if (i === 0) { // Thumb
          b.rotation.x += (init.x + curl - b.rotation.x) * 0.2;
          b.rotation.z += (init.z + (s?0:-0.3) - b.rotation.z) * 0.2; // Немного к ладони
        } else {
          b.rotation.x += (init.x + curl - b.rotation.x) * 0.2;
        }
      });
    });
  }
  renderer.render(scene, camera);
}
anim();
</script></body></html>`;

/* ══════ Reference Modal ══════ */
function ReferenceModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const { words, letters } = getAllGestures();
  const { getFontFamily } = useAccessibility();

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={[rs.wrap, { paddingTop: insets.top }]}>
        <View style={rs.header}>
          <Text style={[rs.title, { fontFamily: getFontFamily('headExtraBold') }]}>Справочник жестов</Text>
          <Pressable onPress={onClose} style={rs.closeBtn}>
            <SymbolView name="xmark.circle.fill" size={28} tintColor="#999" />
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 40, paddingHorizontal: 16 }}>

          {/* Буквы */}
          <View style={rs.sectionRow}>
            <SymbolView name="textformat.abc" size={20} tintColor={Brand.primary} />
            <Text style={[rs.sectionTitle, { fontFamily: getFontFamily('sansBold') }]}>Русский алфавит (А — Я)</Text>
          </View>
          <View style={rs.letterGrid}>
            {letters.map((l) => (
              <View style={[rs.letterCard, l.palmNote === 'от камеры' && rs.letterCardFlip]} key={l.value}>
                <Text style={[rs.letterBig, { fontFamily: getFontFamily('headExtraBold') }]}>{l.value}</Text>
                <Text style={[rs.letterDesc, { fontFamily: getFontFamily('sansMedium') }]}>{l.desc}</Text>
              </View>
            ))}
          </View>

          {/* Демо */}
          <View style={rs.sectionRow}>
            <SymbolView name="text.badge.checkmark" size={20} tintColor={Brand.primary} />
            <Text style={rs.sectionTitle}>Демо-предложения</Text>
          </View>
          {DEMO_SENTENCES.map((s) => (
            <View style={rs.sentCard} key={s.title}>
              <Text style={rs.sentTitle}>{s.title}</Text>
              <Text style={rs.sentSub}>{s.subtitle}</Text>
              {s.steps.map((st, i) => (
                <View style={rs.stepRow} key={i}>
                  <View style={rs.stepBadge}>
                    <Text style={rs.stepNum}>{i + 1}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={rs.stepGesture}>{st.gesture}</Text>
                    <Text style={rs.stepHint}>{st.hint}</Text>
                  </View>
                </View>
              ))}
            </View>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

/* ══════ Main Screen ══════ */
export default function TranslatorScreen() {
  const { speak, isScreenReaderEnabled, fontSizeMultiplier, getFontFamily, handlePress, activeElementId } = useAccessibility();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  const [mode, setMode] = useState<'idle' | 'camera' | 'text' | 'result'>('idle');
  const [showRef, setShowRef] = useState(false);
  const [currentGesture, setCurrentGesture] = useState('');
  const [gestureType, setGestureType] = useState<'word' | 'letter' | ''>('');
  const [sentence, setSentence] = useState('');
  const [isRunning, setIsRunning] = useState(false);

  // Text-to-gesture state
  const hand3DRef = useRef<WebView>(null);
  const [inputText, setInputText] = useState('');
  const [gestureSteps, setGestureSteps] = useState<Array<{ char: string; desc: string; found: boolean }>>([]);
  const [activeStep, setActiveStep] = useState(-1);
  const playTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stabilizer = useRef(new GestureStabilizer(3)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Voice recording state
  const [recording, setRecording] = useState<any>(null);
  const [isRecording, setIsRecording] = useState(false);

  const startVoice = async () => {
    try {
      const { Audio } = require('expo-av');
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording: rec } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      setRecording(rec);
      setIsRecording(true);
    } catch (e) {
      Alert.alert('Голосовой ввод', 'Установите expo-av: npx expo install expo-av');
    }
  };

  const stopVoice = async () => {
    if (!recording) return;
    setIsRecording(false);
    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);
      if (!uri) return;

      // Send to Groq Whisper for transcription
      const formData = new FormData();
      formData.append('file', { uri, name: 'audio.m4a', type: 'audio/m4a' } as any);
      formData.append('model', 'whisper-large-v3');
      formData.append('language', 'ru');

      const res = await fetch('https://api.groq.com/openai/v1/audio/transcriptions', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${process.env.EXPO_PUBLIC_GROQ_API_KEY}` },
        body: formData,
      });
      const data = await res.json();
      if (data.text) {
        setInputText(data.text);
        const steps = textToGestures(data.text);
        setGestureSteps(steps);
        setActiveStep(-1);
        if (isScreenReaderEnabled) speak(`Распознано: ${data.text}`);
      }
    } catch (e) { console.log('Voice stop error', e); }
  };

  const onMessage = useCallback((event: any) => {
    if (!isRunning) return;
    try {
      const landmarks = JSON.parse(event.nativeEvent.data);
      const result = recognizeGesture(landmarks);
      const stable = stabilizer.push(result?.value ?? null);

      if (result) {
        setCurrentGesture(result.value);
        setGestureType(result.type);
      } else {
        setCurrentGesture('...');
        setGestureType('');
      }

      // Автодобавление стабилизированного жеста в предложение
      if (stable) {
        setSentence(prev => {
          // Слова через пробел, буквы слитно
          const isWord = result?.type === 'word';
          if (isWord) return prev + (prev ? ' ' : '') + stable;
          return prev + stable;
        });
        speak(stable);
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.3, duration: 120, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 120, useNativeDriver: true }),
        ]).start();
      }
    } catch {}
  }, [isRunning]);

  const startCam = () => { setMode('camera'); setIsRunning(true); setSentence(''); setCurrentGesture(''); stabilizer.reset(); };
  const stopCam = () => { setIsRunning(false); setMode('idle'); };
  const finishCam = () => {
    setIsRunning(false);
    setMode('result');
    // Автоозвучка если включена
    if (isScreenReaderEnabled && sentence.trim()) {
      setTimeout(() => speak(`${t('translator.result')}: ${sentence}`), 300);
    }
  };

  // Text-to-gesture
  const startText = () => { setMode('text'); setInputText(''); setGestureSteps([]); setActiveStep(-1); };
  const stopText = () => { setMode('idle'); stopPlay(); };

  const convertText = () => {
    if (!inputText.trim()) return;
    const steps = textToGestures(inputText);
    setGestureSteps(steps);
    setActiveStep(-1);
  };

  const playGestures = () => {
    if (gestureSteps.length === 0) return;
    stopPlay();
    let idx = 0;
    
    const showStep = (i: number) => {
      setActiveStep(i);
      const step = gestureSteps[i] as any;
      if (step.char !== ' ') speak(step.char);
      if (step.fingerKey) {
        hand3DRef.current?.injectJavaScript(`if(window.updateGesture) window.updateGesture('${step.fingerKey}', ${step.palm !== false}); true;`);
      }
    };

    showStep(0);
    playTimer.current = setInterval(() => {
      idx++;
      if (idx >= gestureSteps.length) {
        stopPlay();
        // Reset to open hand when done
        hand3DRef.current?.injectJavaScript(`if(window.updateGesture) window.updateGesture('11111', true); true;`);
        setActiveStep(-1);
        return;
      }
      showStep(idx);
    }, 1500);
  };

  const stopPlay = () => {
    if (playTimer.current) { clearInterval(playTimer.current); playTimer.current = null; }
  };

  useEffect(() => () => stopPlay(), []);

  // Handle incoming phrase translation
  useEffect(() => {
    if (params.initialText && typeof params.initialText === 'string') {
      setMode('text');
      setInputText(params.initialText);
      const steps = textToGestures(params.initialText);
      setGestureSteps(steps);
      setActiveStep(-1);
    }
  }, [params.initialText]);

  /* ── Camera ── */
  if (mode === 'camera') {
    return (
      <View style={cs.wrap}>
        <WebView
          originWhitelist={['*']}
          source={{ html: HTML, baseUrl: 'https://localhost' }}
          style={StyleSheet.absoluteFill}
          onMessage={onMessage}
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          javaScriptEnabled
          userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 14_3 like Mac OS X)"
        />

        <SafeAreaView edges={['top']} style={cs.topBar}>
          <Pressable style={cs.iconBtn} onPress={stopCam}>
            <SymbolView name="xmark" size={20} tintColor="#FFF" weight="bold" />
          </Pressable>
          <Pressable style={[cs.iconBtn, { backgroundColor: '#34C759', width: 'auto', paddingHorizontal: 16, flexDirection: 'row', gap: 6 }]} onPress={finishCam}>
            <SymbolView name="checkmark" size={18} tintColor="#FFF" weight="bold" />
            <Text style={{ color: '#FFF', fontWeight: '800', fontSize: 15 }}>{t('translator.ready')}</Text>
          </Pressable>
          <Pressable style={cs.iconBtn} onPress={() => setShowRef(true)}>
            <SymbolView name="book.fill" size={20} tintColor="#FFF" />
          </Pressable>
        </SafeAreaView>

        {/* Рамка */}
        <View style={cs.crossWrap} pointerEvents="none">
          <View style={cs.cross}>
            <View style={[cs.corner, cs.cTL]} />
            <View style={[cs.corner, cs.cTR]} />
            <View style={[cs.corner, cs.cBL]} />
            <View style={[cs.corner, cs.cBR]} />
          </View>
        </View>

        {/* Низ */}
        <LinearGradient colors={['transparent', 'rgba(0,0,0,0.88)']} style={cs.bottom}>
          {gestureType ? (
            <Text style={cs.typeTxt}>{gestureType === 'word' ? t('translator.typeWord') : t('translator.typeLetter')}</Text>
          ) : null}

          <Animated.View style={[cs.gestureBox, { transform: [{ scale: pulseAnim }] }]}>
            <Text style={[cs.gestureTxt, { fontFamily: getFontFamily('headExtraBold') }]}>{currentGesture || '...'}</Text>
          </Animated.View>

          <View style={cs.sentBox}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Text style={[cs.sentTxt, { fontFamily: getFontFamily('sansSemiBold') }]}>{sentence || t('translator.showGesture')}</Text>
            </ScrollView>
          </View>

          <View style={cs.actRow}>
            <Pressable style={cs.actBtn} onPress={() => setSentence(p => p + ' ')}>
              <SymbolView name="space" size={30} tintColor="#FFF" />
              <Text style={cs.actLbl}>{t('translator.space')}</Text>
            </Pressable>
            <Pressable style={cs.actBtn} onPress={() => setSentence(p => p.slice(0, -1))}>
              <SymbolView name="delete.left.fill" size={30} tintColor="#FF9500" />
              <Text style={cs.actLbl}>{t('translator.delete')}</Text>
            </Pressable>
            <Pressable style={cs.actBtn} onPress={() => { setSentence(''); setCurrentGesture(''); stabilizer.reset(); }}>
              <SymbolView name="trash.fill" size={30} tintColor="#FF3B30" />
              <Text style={cs.actLbl}>{t('translator.reset')}</Text>
            </Pressable>
          </View>

          <View style={{ paddingBottom: insets.bottom + 20 }} />
        </LinearGradient>

        <ReferenceModal visible={showRef} onClose={() => setShowRef(false)} />
      </View>
    );
  }

  /* ── Result (after camera) ── */
  if (mode === 'result') {
    return (
      <View style={idles.wrap}>
        <LinearGradient colors={Brand.gradient} style={[idles.header, { paddingTop: insets.top + 20 }]}>
          <View style={{ position: 'absolute', top: insets.top + 20, right: 16, zIndex: 10 }}>
            <LangToggle />
          </View>
          <Text style={[idles.title, { fontSize: 28 * fontSizeMultiplier }]}>{t('translator.result')}</Text>
          <Text style={idles.sub}>{t('translator.resultSub')}</Text>
        </LinearGradient>

        <View style={{ flex: 1, justifyContent: 'center', padding: 20 }}>
          <View style={{ backgroundColor: '#FFF', borderRadius: 24, padding: 24,
            shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.08, shadowRadius: 16 }}>
            <Text style={{ fontSize: 14 * fontSizeMultiplier, fontWeight: '600', color: '#999', marginBottom: 8 }}>{t('translator.recognizedText')}</Text>
            <Text style={{ fontSize: 28 * fontSizeMultiplier, fontWeight: '900', color: Brand.primary, lineHeight: 36 * fontSizeMultiplier }}>
              {sentence || t('translator.nothingRecognized')}
            </Text>
          </View>

          <View style={{ flexDirection: 'row', gap: 12, marginTop: 20 }}>
            <Pressable
              style={{ flex: 1, backgroundColor: Brand.primary, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              onPress={() => { if (sentence.trim()) speak(sentence); }}
            >
              <SymbolView name="speaker.wave.2.fill" size={22} tintColor="#FFF" />
              <Text style={{ color: '#FFF', fontSize: 16 * fontSizeMultiplier, fontWeight: '700' }}>{t('translator.speak')}</Text>
            </Pressable>
            <Pressable
              style={{ flex: 1, backgroundColor: '#F2F2F7', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 }}
              onPress={() => setMode('idle')}
            >
              <SymbolView name="arrow.left" size={20} tintColor={Brand.primary} />
              <Text style={{ color: Brand.primary, fontSize: 16 * fontSizeMultiplier, fontWeight: '700' }}>{t('translator.back')}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  /* ── Text-to-gesture ── */
  if (mode === 'text') {
    return (
      <KeyboardAvoidingView style={ts.wrap} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <LinearGradient colors={Brand.gradient} style={[ts.header, { paddingTop: insets.top + 16 }]}>
          <View style={ts.headerRow}>
            <Pressable onPress={stopText} style={ts.backBtn}>
              <SymbolView name="chevron.left" size={20} tintColor="#FFF" weight="bold" />
            </Pressable>
            <Text style={ts.headerTitle}>{t('translator.textToGestures')}</Text>
            <View style={{ width: 44 }} />
          </View>
        </LinearGradient>

        <View style={ts.inputRow}>
          <TextInput
            style={[ts.input, { fontSize: 17 * fontSizeMultiplier }]}
            placeholder={t('translator.placeholder')}
            placeholderTextColor="#999"
            value={inputText}
            onChangeText={setInputText}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={convertText}
          />
          <Pressable
            style={[ts.convertBtn, { backgroundColor: isRecording ? '#FF3B30' : Brand.primaryFaded, width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' }]}
            onPress={isRecording ? stopVoice : startVoice}
          >
            <SymbolView name={isRecording ? "stop.fill" : "mic.fill"} size={22} tintColor={isRecording ? '#FFF' : Brand.primary} />
          </Pressable>
          <Pressable style={ts.convertBtn} onPress={convertText}>
            <SymbolView name="arrow.right.circle.fill" size={36} tintColor={Brand.primary} />
          </Pressable>
        </View>

        {gestureSteps.length > 0 && (
          <View style={ts.playRow}>
            <Pressable style={ts.playBtn} onPress={playGestures}>
              <SymbolView name="play.fill" size={20} tintColor="#FFF" />
              <Text style={ts.playTxt}>{t('translator.playAnim')}</Text>
            </Pressable>
          </View>
        )}

        {gestureSteps.length > 0 && (
          <View style={{ height: 280 }} pointerEvents="none">
            <WebView
              ref={hand3DRef}
              source={{ html: HAND_3D_HTML.replace('__B64__', HAND_GLB_B64), baseUrl: 'https://localhost' }}
              style={{ flex: 1, backgroundColor: 'transparent' }}
              scrollEnabled={false}
              javaScriptEnabled
            />
          </View>
        )}

        <View style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 40 }}>
            {gestureSteps.length === 0 && inputText.length === 0 && (
              <View style={ts.hint}>
                <SymbolView name="keyboard" size={40} tintColor="#CCC" />
                <Text style={ts.hintTxt}>{t('translator.hintTitle')}</Text>
              </View>
            )}
            {gestureSteps.map((step, i) => (
              <View
                key={i}
                style={[
                  ts.stepCard,
                  activeStep === i && ts.stepCardActive,
                  !step.found && ts.stepCardMissing,
                ]}
              >
                <Text style={[ts.stepChar, activeStep === i && ts.stepCharActive]}>
                  {step.char === ' ' ? '⎵' : step.char}
                </Text>
                <Text style={[ts.stepDesc, activeStep === i && ts.stepDescActive]}>{step.desc}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    );
  }

  /* ── Idle ── */
  return (
    <View style={idles.wrap}>
      <LinearGradient colors={Brand.gradient} style={[idles.header, { paddingTop: insets.top + 20 }]}>
        <View style={{ position: 'absolute', top: insets.top + 20, right: 16, zIndex: 10 }}>
          <LangToggle />
        </View>
        <Text style={[idles.title, { fontSize: 32 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold'), textAlign: 'center' }]}>{t('translator.title')}</Text>
        <Text style={[idles.sub, { fontSize: 14 * fontSizeMultiplier, fontFamily: getFontFamily('sansSemiBold'), textAlign: 'center' }]}>{t('translator.subtitle')}</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={idles.content}>
        {/* Жесты → Текст */}
        <Pressable 
          style={[idles.card, activeElementId === 'tr-cam' && { borderWidth: 3, borderColor: '#FFD700' }]} 
          onPress={() => handlePress('tr-cam', startCam, 'Жесты в текст. Покажите жест перед камерой')}
        >
          <View style={[idles.cardIcon, { backgroundColor: 'rgba(33,130,252,0.1)' }]}>
            <SymbolView name="hand.raised.fill" size={32} tintColor={Brand.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[idles.cardTitle, { fontSize: 17 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>{t('translator.gesturesToText')}</Text>
            <Text style={[idles.cardDesc, { fontSize: 13 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>{t('translator.gesturesToTextDesc')}</Text>
          </View>
          <SymbolView name="chevron.right" size={16} tintColor="#CCC" />
        </Pressable>

        {/* Текст → Жесты */}
        <Pressable 
          style={[idles.card, activeElementId === 'tr-text' && { borderWidth: 3, borderColor: '#FFD700' }]} 
          onPress={() => handlePress('tr-text', startText, 'Текст в жесты. Введите текст или голосовое')}
        >
          <View style={[idles.cardIcon, { backgroundColor: 'rgba(52,199,89,0.1)' }]}>
            <SymbolView name="keyboard.fill" size={32} tintColor="#34C759" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[idles.cardTitle, { fontSize: 17 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>{t('translator.textToGestures')}</Text>
            <Text style={[idles.cardDesc, { fontSize: 13 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>{t('translator.textToGesturesDesc')}</Text>
          </View>
          <SymbolView name="chevron.right" size={16} tintColor="#CCC" />
        </Pressable>

        {/* Справочник */}
        <Pressable 
          style={[idles.card, activeElementId === 'tr-ref' && { borderWidth: 3, borderColor: '#FFD700' }]} 
          onPress={() => handlePress('tr-ref', () => setShowRef(true), 'Справочник. Алфавит жестов от А до Я')}
        >
          <View style={[idles.cardIcon, { backgroundColor: 'rgba(255,149,0,0.1)' }]}>
            <SymbolView name="book.fill" size={32} tintColor="#FF9500" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[idles.cardTitle, { fontSize: 17 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>{t('translator.reference')}</Text>
            <Text style={[idles.cardDesc, { fontSize: 13 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>{t('translator.referenceDesc')}</Text>
          </View>
          <SymbolView name="chevron.right" size={16} tintColor="#CCC" />
        </Pressable>
      </ScrollView>

      <ReferenceModal visible={showRef} onClose={() => setShowRef(false)} />
    </View>
  );
}

/* ══════ Styles ══════ */

// Styles moved to top
