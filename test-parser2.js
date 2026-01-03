const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'public', 'puzzles', 'S5.puz');
const fileBuffer = fs.readFileSync(filePath);
const buf = Buffer.from(fileBuffer);

const width = buf.readUInt8(0x2C);
const height = buf.readUInt8(0x2D);
const numClues = buf.readUInt16LE(0x2E);

console.log(`Puzzle: ${width}x${height}, ${numClues} clues\n`);

// Read solution grid
let pos = 0x34;
const solution = [];
for (let i = 0; i < width * height; i++) {
  const char = String.fromCharCode(buf.readUInt8(pos++));
  solution.push(char);
}

// Read text sections
pos = 0x34 + width * height * 2;
let sectionStart = pos;

// Skip text sections
for (let i = 0; i < 6; i++) {
  const nullPos = buf.indexOf(0x00, sectionStart);
  if (nullPos === -1) break;
  sectionStart = nullPos + 1;
  if (sectionStart >= buf.length) break;
}

// Read clues more carefully
const clues = [];
let clueStart = sectionStart;
let bytesRead = 0;
const maxBytes = Math.min(2000, buf.length - clueStart);

console.log(`Reading clues from offset ${clueStart}, max ${maxBytes} bytes\n`);

while (clues.length < numClues && clueStart < buf.length && bytesRead < maxBytes) {
  const nullPos = buf.indexOf(0x00, clueStart);
  if (nullPos === -1 || nullPos >= buf.length) {
    console.log(`Stopped at clue ${clues.length + 1}: no null terminator found`);
    break;
  }
  
  const clueBytes = buf.slice(clueStart, nullPos);
  const clue = clueBytes.toString('utf8');
  clues.push(clue);
  
  console.log(`Clue ${clues.length}: "${clue.substring(0, 50)}" (${clueBytes.length} bytes, offset ${clueStart}-${nullPos})`);
  
  clueStart = nullPos + 1;
  bytesRead += (nullPos - clueStart + clueBytes.length + 1);
  
  // Safety check
  if (clueStart >= buf.length) break;
}

console.log(`\nTotal clues read: ${clues.length} (expected ${numClues})`);

// Show hex dump of clue area
console.log('\nHex dump of first 200 bytes of clue area:');
const hexDump = buf.slice(sectionStart, Math.min(sectionStart + 200, buf.length));
console.log(hexDump.toString('hex').match(/.{1,32}/g)?.slice(0, 10).join('\n') || 'N/A');

