const fs = require('fs');
const b64 = fs.readFileSync('../lopwoly_rigged_hand_in_psxps1_style.glb').toString('base64');
fs.writeFileSync('src/lib/handModelBase64.ts', 'export const HAND_GLB_B64 = \'' + b64 + '\';\n');

// Also print the node names so the AI knows the bones
const buffer = fs.readFileSync('../lopwoly_rigged_hand_in_psxps1_style.glb');
const magic = buffer.readUInt32LE(0);
if (magic === 0x46546C67) { 
  const jsonChunkLen = buffer.readUInt32LE(12);
  const jsonStr = buffer.toString('utf8', 20, 20 + jsonChunkLen);
  const gltf = JSON.parse(jsonStr);
  const nodes = gltf.nodes.map((n, i) => n.name);
  fs.writeFileSync('bones_list.txt', nodes.join('\n'));
  console.log('Успешно конвертировано! Размер:', b64.length);
  console.log('Я также сохранил список костей в bones_list.txt');
}
