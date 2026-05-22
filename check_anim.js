const fs = require('fs');
const buffer = fs.readFileSync('../rigged_hand.glb');
const magic = buffer.readUInt32LE(0);
if (magic === 0x46546C67) { 
  const jsonChunkLen = buffer.readUInt32LE(12);
  const jsonStr = buffer.toString('utf8', 20, 20 + jsonChunkLen);
  const gltf = JSON.parse(jsonStr);
  console.log("Animations:", gltf.animations ? gltf.animations.length : 0);
  if (gltf.animations) {
    gltf.animations.forEach((a, i) => console.log(`Anim ${i}: ${a.name}`));
  }
}
