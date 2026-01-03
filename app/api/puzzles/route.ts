import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function GET() {
  try {
    const puzzlesDir = path.join(process.cwd(), 'public', 'puzzles')
    
    // Check if directory exists
    if (!fs.existsSync(puzzlesDir)) {
      return NextResponse.json({ puzzles: [] })
    }
    
    const files = fs.readdirSync(puzzlesDir)
    const puzzleFiles = files.filter(file => file.endsWith('.puz'))
    
    return NextResponse.json({ puzzles: puzzleFiles })
  } catch (error) {
    console.error('Error reading puzzles directory:', error)
    return NextResponse.json({ puzzles: [] }, { status: 500 })
  }
}

