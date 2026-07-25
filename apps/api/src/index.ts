import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { env } from './config/env'
import { connectDb } from './config/db'
import { authRouter } from './routes/auth'
import { usersRouter } from './routes/users'
import { farmsRouter } from './routes/farms'
import { cropsRouter } from './routes/crops'
import { productsRouter } from './routes/products'
import { ordersRouter } from './routes/orders'
import { conversationsRouter } from './routes/conversations'
import { uploadsRouter } from './routes/uploads'
import { pricesRouter } from './routes/prices'
import { adminRouter } from './routes/admin'
import { weatherRouter } from './routes/weather'
import { assistantRouter } from './routes/assistant'

const app = express()
app.use(cors())
app.use(express.json())

app.get('/api/v1/health', (_req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/v1/auth', authRouter)
app.use('/api/v1/users', usersRouter)
app.use('/api/v1/farms', farmsRouter)
app.use('/api/v1/crops', cropsRouter)
app.use('/api/v1/products', productsRouter)
app.use('/api/v1/orders', ordersRouter)
app.use('/api/v1/conversations', conversationsRouter)
app.use('/api/v1/uploads', uploadsRouter)
app.use('/api/v1/prices', pricesRouter)
app.use('/api/v1/admin', adminRouter)
app.use('/api/v1/weather', weatherRouter)
app.use('/api/v1/assistant', assistantRouter)

async function main() {
  await connectDb()
  app.listen(env.PORT, () => {
    console.log(`AgriDess API à l'écoute sur le port ${env.PORT}`)
  })
}

main().catch((err) => {
  console.error("Échec du démarrage de l'API :", err)
  process.exit(1)
})
