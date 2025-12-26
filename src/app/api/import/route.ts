import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'
import * as XLSX from 'xlsx'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const networkName = formData.get('networkName') as string
    const subnet = formData.get('subnet') as string

    if (!file || !networkName || !subnet) {
      return NextResponse.json(
        { error: 'File, network name, and subnet are required' },
        { status: 400 }
      )
    }

    // Read Excel file
    const buffer = await file.arrayBuffer()
    const workbook = XLSX.read(buffer, { type: 'array' })
    const sheet = workbook.Sheets[workbook.SheetNames[0]]
    const data = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1 })

    // Create network
    const network = await prisma.network.create({
      data: {
        name: networkName,
        subnet: subnet,
        gateway: null,
        description: `Imported from ${file.name}`,
      },
    })

    // Parse and create IPs
    // Header: 구분, 상세, IP, 접속방법, 계정, 패스워드, 웹접속방법, 웹계정, 패스워드, 비고
    const ipRecords: {
      networkId: string
      ip: string
      category: string | null
      description: string | null
      accessMethod: string | null
      username: string | null
      password: string | null
      webUrl: string | null
      webUsername: string | null
      webPassword: string | null
      note: string | null
      isUsed: boolean
    }[] = []

    for (let i = 1; i < data.length; i++) {
      const row = data[i]
      if (!row || row.length === 0) continue

      const ip = row[2]
      if (!ip || typeof ip !== 'string' || !ip.match(/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/)) {
        continue
      }

      const category = row[0] || null
      const description = row[1] || null
      const accessMethod = row[3] || null
      const username = row[4] || null
      const password = row[5] || null
      const webUrl = row[6] || null
      const webUsername = row[7] || null
      const webPassword = row[8] || null
      const note = row[9] || null

      // Check if IP has any data besides the IP itself
      const isUsed = !!(category || description || accessMethod || username || note)

      ipRecords.push({
        networkId: network.id,
        ip: String(ip),
        category: category ? String(category) : null,
        description: description ? String(description) : null,
        accessMethod: accessMethod ? String(accessMethod) : null,
        username: username ? String(username) : null,
        password: password ? String(password) : null,
        webUrl: webUrl ? String(webUrl) : null,
        webUsername: webUsername ? String(webUsername) : null,
        webPassword: webPassword ? String(webPassword) : null,
        note: note ? String(note) : null,
        isUsed,
      })
    }

    // Batch insert IPs
    if (ipRecords.length > 0) {
      await prisma.ipAddress.createMany({
        data: ipRecords,
        skipDuplicates: true,
      })
    }

    return NextResponse.json({
      success: true,
      networkId: network.id,
      importedCount: ipRecords.length,
    })
  } catch (error) {
    console.error('Failed to import:', error)
    return NextResponse.json({ error: 'Failed to import file' }, { status: 500 })
  }
}
