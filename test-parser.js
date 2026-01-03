const fs = require('fs');
const path = require('path');

// Simple test to see what the parser is producing
const filePath = path.join(__dirname, 'public', 'puzzles', 'S5.puz');
const fileBuffer = fs.readFileSync(filePath);
const buf = Buffer.from(fileBuffer);

// Read basic info
const width = buf.readUInt8(0x2C);
const height = buf.readUInt8(0x2D);
const numClues = buf.readUInt16LE(0x2E);

console.log(`Puzzle: ${width}x${height}, ${numClues} clues`);

// Read solution grid
let pos = 0x34;
const solution = [];
for (let i = 0; i < width * height; i++) {
  const char = String.fromCharCode(buf.readUInt8(pos++));
  solution.push(char);
}

console.log('\nSolution grid:');
for (let row = 0; row < height; row++) {
  let line = '';
  for (let col = 0; col < width; col++) {
    line += solution[row * width + col] + ' ';
  }
  console.log(line);
}

// Read text sections
pos = 0x34 + width * height * 2;
const sections = [];
let sectionStart = pos;

for (let i = 0; i < 6; i++) {
  const nullPos = buf.indexOf(0x00, sectionStart);
  if (nullPos === -1) break;
  const text = buf.slice(sectionStart, nullPos).toString('utf8');
  sections.push(text);
  sectionStart = nullPos + 1;
  if (sectionStart >= buf.length) break;
}

console.log('\nTitle:', sections[0]);
console.log('Author:', sections[1]);

// Read clues
const clues = [];
let clueStart = sectionStart;
for (let i = 0; i < numClues && clueStart < buf.length; i++) {
  const nullPos = buf.indexOf(0x00, clueStart);
  if (nullPos === -1 || nullPos >= buf.length) break;
  const clue = buf.slice(clueStart, nullPos).toString('utf8');
  clues.push(clue);
  clueStart = nullPos + 1;
}

console.log(`\nFound ${clues.length} clues:`);
clues.forEach((clue, i) => {
  console.log(`${i + 1}. ${clue.substring(0, 60)}`);
});

