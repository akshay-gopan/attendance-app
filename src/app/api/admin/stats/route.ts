import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const [totalParticipants, twoYearCount, fourYearCount, groups, recentParticipants] =
    await Promise.all([
      prisma.participant.count(),
      prisma.participant.count({ where: { yearType: 'TWO_YEAR' } }),
      prisma.participant.count({ where: { yearType: 'FOUR_YEAR' } }),
      prisma.group.findMany({
        where: { participants: { some: {} } }, // hide empty staging groups
        include: {
          participants: {
            select: { id: true, fullName: true, sapMailId: true, yearType: true, attendedAt: true },
            orderBy: { attendedAt: 'asc' },
          },
          _count: { select: { participants: true } },
        },
        orderBy: [{ yearType: 'asc' }, { groupNumber: 'asc' }],
      }),
      prisma.participant.findMany({
        orderBy: { attendedAt: 'desc' },
        take: 20,
        include: { group: { select: { groupNumber: true, yearType: true } } },
      }),
    ])

  return NextResponse.json({
    stats: { totalParticipants, twoYearCount, fourYearCount },
    groups,
    recentParticipants,
  })
}
