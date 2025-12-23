import 'dotenv/config'

export const env = {
  PORT: process.env.PORT ? Number(process.env.PORT) : 4000,
  DATABASE_URL: process.env.DATABASE_URL,
  JWT_SECRET: process.env.JWT_SECRET,
  ADMIN_TOKEN: process.env.ADMIN_TOKEN,
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
}

if (!env.DATABASE_URL) throw new Error('Missing DATABASE_URL')
if (!env.JWT_SECRET) throw new Error('Missing JWT_SECRET')
