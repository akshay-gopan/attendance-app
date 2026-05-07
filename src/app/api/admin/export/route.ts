import { NextResponse } from 'next/server'
import { getAdminSession } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import * as XLSX from 'xlsx'

export async function GET() {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const participants = await prisma.participant.findMany({
    orderBy: [{ groupId: 'asc' }, { attendedAt: 'asc' }],
    include: { group: { select: { groupNumber: true, yearType: true } } },
  })

  const twoYear = participants.filter((p) => p.yearType === 'TWO_YEAR')
  const fourYear = participants.filter((p) => p.yearType === 'FOUR_YEAR')

  function toRows(list: typeof participants) {
    return list.map((p) => ({
      'Group No.': p.group?.groupNumber ?? '—',
      'Full Name': p.fullName,
      'SAP Mail ID': p.sapMailId,
      'Programme': p.yearType === 'TWO_YEAR' ? '2 Year' : '4 Year',
      'Registered At': new Date(p.attendedAt).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
        timeZone: 'Asia/Kolkata',
      }),
    }))
  }

  const wb = XLSX.utils.book_new()

  const ws2 = XLSX.utils.json_to_sheet(twoYear.length ? toRows(twoYear) : [{ 'Group No.': '', 'Full Name': 'No participants yet', 'SAP Mail ID': '', 'Programme': '', 'Registered At': '' }])
  styleSheet(ws2)
  XLSX.utils.book_append_sheet(wb, ws2, '2 Year Programme')

  const ws4 = XLSX.utils.json_to_sheet(fourYear.length ? toRows(fourYear) : [{ 'Group No.': '', 'Full Name': 'No participants yet', 'SAP Mail ID': '', 'Programme': '', 'Registered At': '' }])
  styleSheet(ws4)
  XLSX.utils.book_append_sheet(wb, ws4, '4 Year Programme')

  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

  const date = new Date().toISOString().slice(0, 10)
  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="attendance-${date}.xlsx"`,
    },
  })
}

function styleSheet(ws: XLSX.WorkSheet) {
  ws['!cols'] = [
    { wch: 12 },  // Group No.
    { wch: 28 },  // Full Name
    { wch: 32 },  // SAP Mail ID
    { wch: 14 },  // Programme
    { wch: 22 },  // Registered At
  ]
}
