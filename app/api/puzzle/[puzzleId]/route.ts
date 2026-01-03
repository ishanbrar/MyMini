import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import { parsePuzFile, convertToReactCrosswordFormat } from '@/lib/puz-parser'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ puzzleId: string }> | { puzzleId: string } }
) {
  try {
    const resolvedParams = await Promise.resolve(params)
    const puzzleId = resolvedParams.puzzleId
    const filePath = path.join(process.cwd(), 'public', 'puzzles', `${puzzleId}.puz`)
    
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Puzzle not found' }, { status: 404 })
    }
    
    const fileBuffer = fs.readFileSync(filePath)
    const puzzleData = parsePuzFile(fileBuffer.buffer.slice(fileBuffer.byteOffset, fileBuffer.byteOffset + fileBuffer.byteLength))
    const crosswordData = convertToReactCrosswordFormat(puzzleData)
    
    return NextResponse.json({
      ...puzzleData,
      crosswordData
    })
  } catch (error) {
    console.error('Error loading puzzle:', error)
    return NextResponse.json({ error: 'Failed to load puzzle' }, { status: 500 })
  }
}

