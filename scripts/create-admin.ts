import 'dotenv/config'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'

async function main() {
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password) {
    console.error('Please set ADMIN_EMAIL and ADMIN_PASSWORD in your environment before running this script.')
    process.exit(1)
  }
  const passwordHash = await bcrypt.hash(password, 10)
  const user = await prisma.adminUser.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash },
  })
  console.log('Admin user ready:', { id: user.id, email: user.email })
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
}).finally(async () => {
  await prisma.$disconnect()
})
