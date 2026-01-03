import { Buffer } from 'buffer'

export interface PuzzleData {
  title: string
  author: string
  copyright: string
  notes: string
  width: number
  height: number
  solution: string[]
  grid: string[]
  clues: {
    across: Array<{ number: number; clue: string; answer: string; row: number; col: number }>
    down: Array<{ number: number; clue: string; answer: string; row: number; col: number }>
  }
}

export function parsePuzFile(buffer: ArrayBuffer): PuzzleData {
  const buf = Buffer.from(buffer)
  
  // Read header: width and height at offsets 0x2C and 0x2D
  const width = buf.readUInt8(0x2C)
  const height = buf.readUInt8(0x2D)
  const numClues = buf.readUInt16LE(0x2E)
  
  // Read solution grid (starts at 0x34)
  let pos = 0x34
  const solution: string[] = []
  const grid: string[] = []
  
  for (let i = 0; i < width * height; i++) {
    const char = String.fromCharCode(buf.readUInt8(pos++))
    solution.push(char)
    grid.push(char === '.' ? '.' : ' ')
  }
  
  // Skip user state string (same length as solution)
  pos = 0x34 + width * height * 2
  
  // Parse all null-terminated strings (Title, Author, Copyright, Notes, then Clues)
  const strings: string[] = []
  let stringStart = pos
  
  while (stringStart < buf.length && strings.length < numClues + 10) {
    const nullPos = buf.indexOf(0x00, stringStart)
    if (nullPos === -1) break
    
    const text = buf.slice(stringStart, nullPos).toString('utf8')
    strings.push(text)
    stringStart = nullPos + 1
  }
  
  // Extract metadata (first 6 strings: title, author, copyright, and 3 optional fields)
  const title = strings[0] || 'Untitled'
  const author = strings[1] || 'Unknown'
  const copyright = strings[2] || ''
  const notes = strings[5] || ''
  
  // Collect clues starting from index 3 (after title, author, copyright)
  const clueStrings: string[] = []
  for (let i = 3; i < strings.length && clueStrings.length < numClues; i++) {
    if (strings[i].length > 0 && !strings[i].includes('Created on')) {
      clueStrings.push(strings[i])
    }
  }
  
  // Build number grid and assign clues sequentially
  const numbers: number[][] = []
  const clueAssignments: Array<{ number: number; row: number; col: number; hasAcross: boolean; hasDown: boolean; acrossClue?: string; downClue?: string }> = []
  
  let currentNumber = 1
  let clueIndex = 0
  
  // Iterate through grid row by row, then column by column (same order as numbering)
  for (let row = 0; row < height; row++) {
    numbers[row] = []
    for (let col = 0; col < width; col++) {
      const idx = row * width + col
      const cell = solution[idx]
      
      // Check if this is a black square
      const isBlack = cell === '.' || cell === '-' || cell === ':'
      
      if (isBlack) {
        numbers[row][col] = 0
        continue
      }
      
      // Check if starts an ACROSS clue
      const isStartOfAcross = col === 0 || solution[row * width + col - 1] === '.' || solution[row * width + col - 1] === '-' || solution[row * width + col - 1] === ':'
      const hasAcross = col < width - 1 && solution[row * width + col + 1] !== '.' && solution[row * width + col + 1] !== '-' && solution[row * width + col + 1] !== ':'
      const startsAcross = isStartOfAcross && hasAcross
      
      // Check if starts a DOWN clue
      const isStartOfDown = row === 0 || solution[(row - 1) * width + col] === '.' || solution[(row - 1) * width + col] === '-' || solution[(row - 1) * width + col] === ':'
      const hasDown = row < height - 1 && solution[(row + 1) * width + col] !== '.' && solution[(row + 1) * width + col] !== '-' && solution[(row + 1) * width + col] !== ':'
      const startsDown = isStartOfDown && hasDown
      
      // Number this cell if it starts either across or down
      if (startsAcross || startsDown) {
        numbers[row][col] = currentNumber
        
        // Create assignment entry
        const assignment: { number: number; row: number; col: number; hasAcross: boolean; hasDown: boolean; acrossClue?: string; downClue?: string } = {
          number: currentNumber,
          row,
          col,
          hasAcross: startsAcross,
          hasDown: startsDown
        }
        
        // Assign clues sequentially: across first (if applicable), then down (if applicable)
        if (startsAcross && clueIndex < clueStrings.length) {
          assignment.acrossClue = clueStrings[clueIndex++]
        }
        if (startsDown && clueIndex < clueStrings.length) {
          assignment.downClue = clueStrings[clueIndex++]
        }
        
        clueAssignments.push(assignment)
        currentNumber++
      } else {
        numbers[row][col] = 0
      }
    }
  }
  
  // Log clue assignment verification
  const assignedClueCount = clueAssignments.reduce((count, a) => {
    return count + (a.acrossClue ? 1 : 0) + (a.downClue ? 1 : 0)
  }, 0)
  console.log(`Clue assignment: Found ${clueStrings.length} clues in file, assigned ${assignedClueCount} clues to grid`)
  if (clueStrings.length !== assignedClueCount) {
    console.warn(`WARNING: Clue count mismatch! Expected ${clueStrings.length} clues but assigned ${assignedClueCount}`)
  }
  
  // Build clue arrays from assignments
  const acrossClues: Array<{ number: number; clue: string; answer: string; row: number; col: number }> = []
  const downClues: Array<{ number: number; clue: string; answer: string; row: number; col: number }> = []
  
  for (const assignment of clueAssignments) {
    // Extract answer for across clue if it exists
    if (assignment.hasAcross && assignment.acrossClue) {
      let answer = ''
      for (let c = assignment.col; c < width; c++) {
        const char = solution[assignment.row * width + c]
        if (char === '.' || char === '-' || char === ':') break
        answer += char
      }
      
      acrossClues.push({
        number: assignment.number,
        clue: assignment.acrossClue,
        answer,
        row: assignment.row,
        col: assignment.col
      })
    }
    
    // Extract answer for down clue if it exists
    if (assignment.hasDown && assignment.downClue) {
      let answer = ''
      for (let r = assignment.row; r < height; r++) {
        const char = solution[r * width + assignment.col]
        if (char === '.' || char === '-' || char === ':') break
        answer += char
      }
      
      downClues.push({
        number: assignment.number,
        clue: assignment.downClue,
        answer,
        row: assignment.row,
        col: assignment.col
      })
    }
  }
  
  // Sort by number to ensure correct order
  acrossClues.sort((a, b) => a.number - b.number)
  downClues.sort((a, b) => a.number - b.number)
  
  return {
    title,
    author,
    copyright,
    notes,
    width,
    height,
    solution,
    grid,
    clues: {
      across: acrossClues,
      down: downClues
    }
  }
}

export function convertToReactCrosswordFormat(puzzleData: PuzzleData) {
  const data: any = {
    across: {},
    down: {}
  }
  
  puzzleData.clues.across.forEach((clue) => {
    data.across[clue.number] = {
      clue: clue.clue,
      answer: clue.answer,
      row: clue.row,
      col: clue.col
    }
  })
  
  puzzleData.clues.down.forEach((clue) => {
    data.down[clue.number] = {
      clue: clue.clue,
      answer: clue.answer,
      row: clue.row,
      col: clue.col
    }
  })
  
  return data
}
