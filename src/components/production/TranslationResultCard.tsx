import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { SymbolView } from 'expo-symbols';
import { Brand, BorderRadius, Spacing } from '@/constants/theme';
import { useAccessibility } from '@/context/AccessibilityContext';
import { HAND_GLB_B64 } from '@/lib/handModelBase64';
import { textToGestures } from '@/lib/gestureRecognizer';
import { VisualTranslationResult } from '@/types/production';

export function TranslationResultCard({ result }: { result: VisualTranslationResult | null }) {
  const { fontSizeMultiplier, getFontFamily, colors } = useAccessibility();
  const avatarSteps = useMemo(() => {
    if (result?.type !== 'avatar') {
      return [];
    }

    return textToGestures(normalizeForDactyl(result.text))
      .filter((step) => step.found && step.fingerKey)
      .slice(0, 64)
      .map((step) => ({
        char: step.char,
        fingerKey: step.fingerKey,
        palm: step.palm !== false,
      }));
  }, [result]);

  const avatarScript = useMemo(() => {
    if (result?.type !== 'avatar') {
      return '';
    }

    return `
      window.__gestureQueue = ${JSON.stringify(avatarSteps)};
      if (window.playGestureSequence) {
        window.playGestureSequence(window.__gestureQueue);
      }
      true;
    `;
  }, [avatarSteps, result]);

  if (!result) {
    return (
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <SymbolView name="hand.raised.fill" size={62} tintColor={Brand.primary} />
        <Text style={[styles.title, { color: colors.text, fontSize: 21 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
          Visual translation
        </Text>
        <Text style={[styles.description, { color: colors.textSecondary, fontSize: 14 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>
          Select a phrase or start speech recognition.
        </Text>
      </View>
    );
  }

  if (result.type === 'avatar') {
    return (
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
        <View style={styles.webStage}>
          <WebView
            key={`${result.text}-${avatarSteps.length}`}
            originWhitelist={['*']}
            source={{ html: HAND_3D_HTML.replace('__B64__', HAND_GLB_B64), baseUrl: 'https://localhost' }}
            injectedJavaScript={avatarScript}
            javaScriptEnabled
            scrollEnabled={false}
            style={styles.webView}
            containerStyle={styles.webViewContainer}
          />
          <View style={styles.badge}>
            <Text style={styles.badgeText}>3D</Text>
          </View>
        </View>
        <Text style={[styles.title, { color: colors.text, fontSize: 20 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
          {result.title}
        </Text>
        <Text style={[styles.mainText, { color: colors.text, fontSize: 22 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>
          {result.text}
        </Text>
        <Text style={[styles.description, { color: colors.textSecondary, fontSize: 13 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>
          {avatarSteps.length > 0
            ? `3D hand is showing ${avatarSteps.length} gesture steps.`
            : result.description}
        </Text>
      </View>
    );
  }

  const icon = result.type === 'video' ? 'play.rectangle.fill' : result.pictogram;

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.cardBorder }]}>
      <View style={styles.stage}>
        <SymbolView name={icon as any} size={76} tintColor={Brand.primary} />
      </View>
      <Text style={[styles.title, { color: colors.text, fontSize: 20 * fontSizeMultiplier, fontFamily: getFontFamily('sansBold') }]}>
        {result.title}
      </Text>
      <Text style={[styles.mainText, { color: colors.text, fontSize: 22 * fontSizeMultiplier, fontFamily: getFontFamily('headExtraBold') }]}>
        {result.text}
      </Text>
      <Text style={[styles.description, { color: colors.textSecondary, fontSize: 13 * fontSizeMultiplier, fontFamily: getFontFamily('sansMedium') }]}>
        {result.description}
      </Text>
    </View>
  );
}

function normalizeForDactyl(text: string) {
  return text
    .toUpperCase()
    .replace(/[ӘƏ]/g, 'А')
    .replace(/Ғ/g, 'Г')
    .replace(/Қ/g, 'К')
    .replace(/Ң/g, 'Н')
    .replace(/Ө/g, 'О')
    .replace(/[ҰҮ]/g, 'У')
    .replace(/Һ/g, 'Х')
    .replace(/І/g, 'И')
    .replace(/Ё/g, 'Е')
    .replace(/[ЪЬ]/g, '')
    .replace(/[^А-Я ]/g, ' ');
}

const HAND_3D_HTML = `<!DOCTYPE html><html><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
<script src="https://cdn.jsdelivr.net/npm/three@0.140.0/build/three.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/three@0.140.0/examples/js/loaders/GLTFLoader.js"></script>
<style>
html,body{margin:0;width:100%;height:100%;overflow:hidden;background:transparent;}
#debug{position:absolute;left:10px;top:10px;z-index:3;color:#2182FC;font:700 12px system-ui;background:rgba(255,255,255,.86);border-radius:10px;padding:6px 8px;}
#letter{position:absolute;right:12px;bottom:12px;z-index:3;color:#fff;background:#2182FC;border-radius:14px;min-width:42px;height:42px;display:flex;align-items:center;justify-content:center;font:900 18px system-ui;box-shadow:0 8px 18px rgba(33,130,252,.26);}
canvas{display:block;}
</style>
</head><body>
<div id="debug">Loading 3D hand...</div>
<div id="letter">...</div>
<script>
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 0.6, 7.2);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputEncoding = THREE.sRGBEncoding;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 0.9));
const key = new THREE.DirectionalLight(0xffffff, 1.4);
key.position.set(4, 7, 8);
scene.add(key);
const fill = new THREE.DirectionalLight(0x9fc8ff, 0.8);
fill.position.set(-5, 2, 5);
scene.add(fill);

let handRoot = null;
let fingerBones = [[], [], [], [], []];
let initialRots = null;
let targetFinger = [1, 1, 1, 1, 1];
let targetPalm = true;
let idleT = 0;

function lower(value){ return String(value || '').toLowerCase(); }
function findBones(root, names){
  const found = [];
  root.traverse((node) => {
    const n = lower(node.name);
    if (names.some((name) => n.includes(name))) found.push(node);
  });
  return found.sort((a,b) => a.name.localeCompare(b.name)).slice(0, 4);
}

function fitObject(root){
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  root.position.sub(center);
  const maxAxis = Math.max(size.x, size.y, size.z) || 1;
  const scale = 3.15 / maxAxis;
  root.scale.setScalar(scale);
  root.rotation.x = -0.18;
  root.rotation.y = 0.12;
}

const loader = new THREE.GLTFLoader();
const b64 = "__B64__";
const binaryString = window.atob(b64);
const bytes = new Uint8Array(binaryString.length);
for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);

loader.parse(bytes.buffer, '', (gltf) => {
  handRoot = gltf.scene;
  fitObject(handRoot);
  scene.add(handRoot);

  handRoot.traverse((node) => {
    if (node.isSkinnedMesh || node.isMesh) {
      node.frustumCulled = false;
      if (node.material) {
        const materials = Array.isArray(node.material) ? node.material : [node.material];
        materials.forEach((material) => {
          if (material.color) material.color = new THREE.Color(0xf2b08a);
          if ('roughness' in material) material.roughness = 0.68;
          if ('metalness' in material) material.metalness = 0.02;
          material.needsUpdate = true;
        });
      }
    }
  });

  const byName = (terms) => findBones(handRoot, terms);
  fingerBones[0] = byName(['thumb']);
  fingerBones[1] = byName(['index']);
  fingerBones[2] = byName(['middle']);
  fingerBones[3] = byName(['ring']);
  fingerBones[4] = byName(['pinky', 'little']);
  document.getElementById('debug').style.display = 'none';

  if (window.__gestureQueue && window.playGestureSequence) {
    window.playGestureSequence(window.__gestureQueue);
  }
}, undefined, () => {
  document.getElementById('debug').textContent = '3D load error';
});

window.updateGesture = function(fingerKey, palm, label) {
  targetFinger = String(fingerKey || '11111').split('').map((value) => value === '1' ? 1 : 0);
  while (targetFinger.length < 5) targetFinger.push(1);
  targetPalm = palm !== false;
  document.getElementById('letter').textContent = label || '...';
};

window.playGestureSequence = function(steps) {
  const queue = Array.isArray(steps) && steps.length ? steps : [{ fingerKey: '11111', palm: true, char: '...' }];
  let index = 0;
  if (window.__gestureTimer) clearInterval(window.__gestureTimer);
  const show = () => {
    const step = queue[index % queue.length];
    window.updateGesture(step.fingerKey, step.palm, step.char);
    index += 1;
  };
  show();
  window.__gestureTimer = setInterval(show, 920);
};

function animate(){
  requestAnimationFrame(animate);
  idleT += 0.016;
  if (handRoot) {
    if (!initialRots && fingerBones.some((bones) => bones.length)) {
      initialRots = fingerBones.map((bones) => bones.map((bone) => bone.rotation.clone()));
    }
    const targetY = (targetPalm ? 0.12 : Math.PI + 0.12) + Math.sin(idleT) * 0.025;
    handRoot.rotation.y += (targetY - handRoot.rotation.y) * 0.12;
    handRoot.rotation.z = Math.sin(idleT * 0.7) * 0.035;

    fingerBones.forEach((bones, fingerIndex) => {
      bones.forEach((bone, jointIndex) => {
        const init = initialRots?.[fingerIndex]?.[jointIndex];
        if (!init) return;
        const open = targetFinger[fingerIndex] === 1;
        const curl = open ? 0 : (fingerIndex === 0 ? 0.55 : 1.28 + jointIndex * 0.12);
        bone.rotation.x += (init.x + curl - bone.rotation.x) * 0.2;
        if (fingerIndex === 0) {
          bone.rotation.z += (init.z + (open ? 0 : -0.38) - bone.rotation.z) * 0.18;
        }
      });
    });
  }
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
</script></body></html>`;

const styles = StyleSheet.create({
  card: {
    minHeight: 300,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    padding: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  stage: {
    width: 178,
    height: 128,
    borderRadius: 28,
    backgroundColor: Brand.primaryFaded,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  webStage: {
    width: '100%',
    height: 292,
    borderRadius: 24,
    backgroundColor: '#EAF4FF',
    overflow: 'hidden',
  },
  webViewContainer: {
    backgroundColor: 'transparent',
  },
  webView: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  badge: {
    position: 'absolute',
    top: 12,
    right: 12,
    minWidth: 42,
    height: 32,
    borderRadius: 16,
    backgroundColor: Brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  title: {
    textAlign: 'center',
  },
  mainText: {
    textAlign: 'center',
    lineHeight: 31,
  },
  description: {
    textAlign: 'center',
    lineHeight: 20,
  },
});
