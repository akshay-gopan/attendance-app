import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const participants = await prisma.participant.findMany({
    orderBy: { attendedAt: 'desc' },
    include: { group: { select: { groupNumber: true, yearType: true } } },
  })

  return NextResponse.json({ participants })
}
