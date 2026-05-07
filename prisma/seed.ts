import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'
import 'dotenv/config'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const prisma = new PrismaClient({ adapter })

async function main() {
  const hashed = await bcrypt.hash('admin@2024', 10)
  await prisma.admin.upsert({
    where: { username: 'admin' },
    update: {},
    create: { username: 'admin', password: hashed },
  })
  console.log('Seed complete: admin user created (username: admin, password: admin@2024)')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
