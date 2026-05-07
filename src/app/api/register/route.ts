import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { assignGroup, GroupsFullError } from '@/lib/grouping'
import { signToken } from '@/lib/auth'
import { YearType } from '@prisma/client'

export async function POST(req: NextRequest) {
  try {
    const { fullName, sapMailId, yearType } = await req.json()

    if (!fullName || !sapMailId || !yearType) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 })
    }

    if (!sapMailId.toLowerCase().endsWith('@sap.com')) {
      return NextResponse.json({ error: 'Please use your SAP email address' }, { status: 400 })
    }

    const prismaYearType = yearType === '2Year' ? YearType.TWO_YEAR : YearType.FOUR_YEAR

    // Check if already registered
    const existing = await prisma.participant.findUnique({
      where: { sapMailId: sapMailId.toLowerCase() },
      include: { group: true },
    })

    if (existing) {
      const token = await signToken({ id: existing.id, sapMailId: existing.sapMailId })
      const response = NextResponse.json({
        success: true,
        participant: {
          id: existing.id,
          fullName: existing.fullName,
          sapMailId: existing.sapMailId,
          yearType: existing.yearType,
          groupNumber: existing.group?.groupNumber,
          groupYearType: existing.group?.yearType,
          attendedAt: existing.attendedAt,
          alreadyRegistered: true,
        },
      })
      response.cookies.set('participant_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 8,
        path: '/',
      })
      return response
    }

    const participant = await prisma.participant.create({
      data: {
        fullName: fullName.trim(),
        sapMailId: sapMailId.toLowerCase().trim(),
        yearType: prismaYearType,
      },
    })

    await assignGroup(participant.id, prismaYearType)

    const updated = await prisma.participant.findUnique({
      where: { id: participant.id },
      include: { group: true },
    })

    const token = await signToken({ id: updated!.id, sapMailId: updated!.sapMailId })
    const response = NextResponse.json({
      success: true,
      participant: {
        id: updated!.id,
        fullName: updated!.fullName,
        sapMailId: updated!.sapMailId,
        yearType: updated!.yearType,
        groupNumber: updated!.group?.groupNumber,
        groupYearType: updated!.group?.yearType,
        attendedAt: updated!.attendedAt,
        alreadyRegistered: false,
      },
    })
    response.cookies.set('participant_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 8,
      path: '/',
    })
    return response
  } catch (error) {
    if (error instanceof GroupsFullError) {
      return NextResponse.json({ error: error.message }, { status: 409 })
    }
    console.error('Register error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
