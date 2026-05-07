import { YearType } from '@prisma/client'
import { prisma } from './prisma'

const MAX_GROUP_SIZE = 5
const TARGET_CONCURRENT = 3
const LOCK_KEY = { TWO_YEAR: 1001, FOUR_YEAR: 1002 }

// Fixed group number pools — these are the only numbers ever used
const GROUP_POOL: Record<YearType, number[]> = {
  TWO_YEAR:  Array.from({ length: 21 }, (_, i) => i + 1),   // 1–21
  FOUR_YEAR: Array.from({ length: 11 }, (_, i) => i + 22),  // 22–32
}

export class GroupsFullError extends Error {
  constructor(yearType: YearType) {
    const pool = GROUP_POOL[yearType]
    const label = yearType === 'TWO_YEAR' ? '2 Year' : '4 Year'
    super(
      `All ${pool.length} groups for ${label} are full ` +
      `(max ${pool.length * MAX_GROUP_SIZE} participants).`
    )
    this.name = 'GroupsFullError'
  }
}

export async function assignGroup(participantId: string, yearType: YearType): Promise<string> {
  return prisma.$transaction(async (tx) => {
    // Serialize per year type so concurrent requests see an up-to-date group list
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(${LOCK_KEY[yearType]})`

    const allGroups = await tx.group.findMany({
      where: { yearType },
      include: { _count: { select: { participants: true } } },
    })

    const openGroups = allGroups.filter((g) => g._count.participants < MAX_GROUP_SIZE)
    const existingNumbers = new Set(allGroups.map((g) => g.groupNumber))
    const pool = GROUP_POOL[yearType]

    // Open up to TARGET_CONCURRENT groups from the fixed pool
    const allOpen = [...openGroups]
    const needed = Math.max(0, TARGET_CONCURRENT - openGroups.length)
    for (let i = 0; i < needed; i++) {
      const nextNum = pool.find((n) => !existingNumbers.has(n))
      if (nextNum === undefined) break // pool exhausted, use what's open
      existingNumbers.add(nextNum)
      const g = await tx.group.create({ data: { groupNumber: nextNum, yearType } })
      allOpen.push({ ...g, _count: { participants: 0 } } as (typeof allOpen)[0])
    }

    if (allOpen.length === 0) {
      throw new GroupsFullError(yearType)
    }

    // Uniformly random — simultaneous registrations spread across groups
    const chosen = allOpen[Math.floor(Math.random() * allOpen.length)]

    await tx.participant.update({
      where: { id: participantId },
      data: { groupId: chosen.id },
    })

    return chosen.id
  })
}
