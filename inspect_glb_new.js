const fs = require('fs');
const buffer = fs.readFileSync('../lopwoly_rigged_hand_in_psxps1_style.glb');
const magic = buffer.readUInt32LE(0);
if (magic === 0x46546C67) { 
  const jsonChunkLen = buffer.readUInt32LE(12);
  const jsonChunkType = buffer.readUInt32LE(16);
  if (jsonChunkType === 0x4E4F534A) { 
    const jsonStr = buffer.toString('utf8', 20, 20 + jsonChunkLen);
    const gltf = JSON.parse(jsonStr);
    const nodes = gltf.nodes.map((n, i) => `${i}: ${n.name}`);
    console.log("All nodes:");
    console.log(nodes.join('\n'));
  }
}
