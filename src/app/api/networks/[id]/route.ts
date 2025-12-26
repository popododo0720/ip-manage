import { prisma } from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

type Params = Promise<{ id: string }>

// GET single network
export async function GET(request: NextRequest, { params }: { params: Params }) {
  try {
    const { id } = await params
    const network = await prisma.network.findUnique({
      where: { id },
      include: { ipAddresses: { orderBy: { ip: 'asc' } } },
    })

    if (!network) {
      return NextResponse.json({ error: 'Network not found' }, { status: 404 })
    }

    return NextResponse.json(network)
  } catch (error) {
    console.error('Failed to fetch network:', error)
    return NextResponse.json({ error: 'Failed to fetch network' }, { status: 500 })
  }
}

// PUT update network
export async function PUT(request: NextRequest, { params }: { params: Params }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, subnet, gateway, description } = body

    const network = await prisma.network.update({
      where: { id },
      data: { name, subnet, gateway, description },
    })

    return NextResponse.json(network)
  } catch (error) {
    console.error('Failed to update network:', error)
    return NextResponse.json({ error: 'Failed to update network' }, { status: 500 })
  }
}

// DELETE network
export async function DELETE(request: NextRequest, { params }: { params: Params }) {
  try {
    const { id } = await params
    await prisma.network.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete network:', error)
    return NextResponse.json({ error: 'Failed to delete network' }, { status: 500 })
  }
}
