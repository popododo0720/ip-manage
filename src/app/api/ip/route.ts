import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

// GET all IPs (with optional network filter)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    const networkId = searchParams.get('networkId')
    const search = searchParams.get('search')

    const page = Number(searchParams.get('page') ?? 1)
    const pageSize = Number(searchParams.get('pageSize') ?? 25)
    const skip = (page - 1) * pageSize

    const where: Record<string, unknown> = {}
    if (networkId) where.networkId = networkId
    if (search) {
      where.OR = [
        { ip: { contains: search } },
        { category: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { note: { contains: search, mode: 'insensitive' } },
      ]
    }

    // 1️⃣ 전체 개수
    const total = await prisma.ipAddress.count({ where })

    // 2️⃣ 페이지 데이터
    const items = await prisma.ipAddress.findMany({
      where,
      include: { network: true },
      skip,
      take: pageSize,
    })

    // 3️⃣ IP 숫자 정렬 (기존 로직 유지)
    items.sort((a, b) => {
      const partsA = a.ip.split('.').map(Number)
      const partsB = b.ip.split('.').map(Number)
      for (let i = 0; i < 4; i++) {
        if (partsA[i] !== partsB[i]) return partsA[i] - partsB[i]
      }
      return 0
    })

    return NextResponse.json({ items, total })
  } catch (error) {
    console.error('Failed to fetch IPs:', error)
    return NextResponse.json({ error: 'Failed to fetch IPs' }, { status: 500 })
  }
}

// POST create IP
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      networkId,
      ip,
      category,
      description,
      accessMethod,
      username,
      password,
      webUrl,
      webUsername,
      webPassword,
      note,
      isUsed,
    } = body

    if (!networkId || !ip) {
      return NextResponse.json(
        { error: 'Network ID and IP are required' },
        { status: 400 }
      )
    }

    const ipAddress = await prisma.ipAddress.create({
      data: {
        networkId,
        ip,
        category,
        description,
        accessMethod,
        username,
        password,
        webUrl,
        webUsername,
        webPassword,
        note,
        isUsed: isUsed ?? false,
      },
    })

    return NextResponse.json(ipAddress, { status: 201 })
  } catch (error) {
    console.error('Failed to create IP:', error)
    return NextResponse.json({ error: 'Failed to create IP' }, { status: 500 })
  }
}
