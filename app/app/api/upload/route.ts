
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { writeFile } from 'fs/promises'
import path from 'path'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession()
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Generar nombre único para el archivo
    const timestamp = Date.now()
    const originalName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
    const fileName = `${timestamp}_${originalName}`

    // Crear directorio uploads si no existe
    const uploadsDir = path.join(process.cwd(), 'uploads')
    const filePath = path.join(uploadsDir, fileName)

    try {
      await writeFile(filePath, buffer)
    } catch (error) {
      // Si no se puede escribir en uploads, intentar con public/uploads
      const publicUploadsDir = path.join(process.cwd(), 'public', 'uploads')
      const publicFilePath = path.join(publicUploadsDir, fileName)
      await writeFile(publicFilePath, buffer)
      
      return NextResponse.json({
        success: true,
        url: `/uploads/${fileName}`,
        fileName: originalName,
        size: file.size,
        type: file.type
      })
    }

    return NextResponse.json({
      success: true,
      url: `/api/files/${fileName}`,
      fileName: originalName,
      size: file.size,
      type: file.type
    })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
