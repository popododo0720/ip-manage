import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

type Params = Promise<{ id: string }>

// GET single IP
export async function GET(request: NextRequest, { params }: { params: Params }) {
  try {
    const { id } = await params
    const ip = await prisma.ipAddress.findUnique({
      where: { id },
      include: { network: true },
    })

    if (!ip) {
      return NextResponse.json({ error: 'IP not found' }, { status: 404 })
    }

    return NextResponse.json(ip)
  } catch (error) {
    console.error('Failed to fetch IP:', error)
    return NextResponse.json({ error: 'Failed to fetch IP' }, { status: 500 })
  }
}

// PUT update IP
export async function PUT(request: NextRequest, { params }: { params: Params }) {
  try {
    const { id } = await params
    const body = await request.json()

    const ip = await prisma.ipAddress.update({
      where: { id },
      data: {
        category: body.category,
        description: body.description,
        accessMethod: body.accessMethod,
        username: body.username,
        password: body.password,
        webUrl: body.webUrl,
        webUsername: body.webUsername,
        webPassword: body.webPassword,
        note: body.note,
        isUsed: body.isUsed,
      },
    })

    return NextResponse.json(ip)
  } catch (error) {
    console.error('Failed to update IP:', error)
    return NextResponse.json({ error: 'Failed to update IP' }, { status: 500 })
  }
}

// DELETE IP
export async function DELETE(request: NextRequest, { params }: { params: Params }) {
  try {
    const { id } = await params
    await prisma.ipAddress.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete IP:', error)
    return NextResponse.json({ error: 'Failed to delete IP' }, { status: 500 })
  }
}
