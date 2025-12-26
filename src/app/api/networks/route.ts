import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

// GET all networks
export async function GET() {
  try {
    const networks = await prisma.network.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { ipAddresses: true } },
      },
    })
    return NextResponse.json(networks)
  } catch (error) {
    console.error('Failed to fetch networks:', error)
    return NextResponse.json({ error: 'Failed to fetch networks' }, { status: 500 })
  }
}

// POST create network
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, subnet, gateway, description, ips } = body

    if (!name || !subnet) {
      return NextResponse.json(
        { error: 'Name and subnet are required' },
        { status: 400 }
      )
    }

    // 1️⃣ 네트워크 생성
    const network = await prisma.network.create({
      data: { name, subnet, gateway, description },
    })

    // 2️⃣ IP 대량 생성
    if (Array.isArray(ips) && ips.length > 0) {
      await prisma.ipAddress.createMany({
        data: ips.map((ip: string) => ({
          ip,
          networkId: network.id,
          isUsed: false,
        })),
        skipDuplicates: true,
      })
    }

    return NextResponse.json(network, { status: 201 })
  } catch (error) {
    console.error('Failed to create network:', error)
    return NextResponse.json({ error: 'Failed to create network' }, { status: 500 })
  }
}
