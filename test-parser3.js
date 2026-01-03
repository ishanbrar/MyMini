const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'public', 'puzzles', 'S5.puz');
const fileBuffer = fs.readFileSync(filePath);
const buf = Buffer.from(fileBuffer);

const width = buf.readUInt8(0x2C);
const height = buf.readUInt8(0x2D);
const numClues = buf.readUInt16LE(0x2E);

console.log(`Puzzle: ${width}x${height}, ${numClues} clues, file size: ${buf.length} bytes\n`);

// Read solution grid
let pos = 0x34;
const solution = [];
for (let i = 0; i < width * height; i++) {
  const char = String.fromCharCode(buf.readUInt8(pos++));
  solution.push(char);
}

// Display solution grid
console.log('Solution grid:');
for (let row = 0; row < height; row++) {
  let line = '';
  for (let col = 0; col < width; col++) {
    line += solution[row * width + col] + ' ';
  }
  console.log(line);
}

// Read text sections
pos = 0x34 + width * height * 2;
let sectionStart = pos;
const sections = [];

for (let i = 0; i < 6; i++) {
  const nullPos = buf.indexOf(0x00, sectionStart);
  if (nullPos === -1) break;
  const text = buf.slice(sectionStart, nullPos).toString('utf8');
  sections.push(text);
  sectionStart = nullPos + 1;
  if (sectionStart >= buf.length) break;
}

console.log('\nText sections:');
sections.forEach((s, i) => console.log(`${i}: "${s}"`));

// Now read ALL clues until we hit the end or get numClues
console.log(`\nReading clues from offset ${sectionStart}:`);
const clues = [];
let clueStart = sectionStart;

while (clues.length < numClues && clueStart < buf.length - 1) {
  const nullPos = buf.indexOf(0x00, clueStart);
  if (nullPos === -1) {
    // Try to read until end of file
    if (clueStart < buf.length) {
      const remaining = buf.slice(clueStart).toString('utf8').trim();
      if (remaining.length > 0) {
        clues.push(remaining);
      }
    }
    break;
  }
  
  if (nullPos === clueStart) {
    // Empty clue, skip
    clueStart++;
    continue;
  }
  
  const clueBytes = buf.slice(clueStart, nullPos);
  const clue = clueBytes.toString('utf8');
  
  if (clue.length > 0) {
    clues.push(clue);
    console.log(`Clue ${clues.length}: "${clue.substring(0, 50)}"`);
  }
  
  clueStart = nullPos + 1;
}

console.log(`\nTotal clues found: ${clues.length} (expected ${numClues})`);

