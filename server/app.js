import express from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { randomUUID } from 'node:crypto'
import { writeFile, readFile, mkdir } from 'node:fs/promises'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb'
import { places } from '../src/data.js'
import { respond, tripSchema } from './mate.js'

const table = process.env.TRIPS_TABLE
const db = table ? DynamoDBDocumentClient.from(new DynamoDBClient({})) : null
const dataDir = process.env.DATA_PATH || 'data'
const question = z.object({
  trip: tripSchema.nullable(),
  context: z
    .array(z.enum(places.map((p) => p.id)))
    .max(14)
    .default([]),
  question: z.string().trim().min(1).max(500),
  history: z.array(z.string().max(3000)).max(6).default([]),
})
export const app = express()
app.disable('x-powered-by')
app.use(
  '/api',
  express.json({ limit: '4mb' }),
  rateLimit({
    windowMs: 60000,
    limit: 60,
    standardHeaders: true,
    legacyHeaders: false,
    validate: { xForwardedForHeader: false },
  }),
)
app.get('/api/health', (_, res) =>
  res.json({
    status: 'ok',
    assistant: process.env.BEDROCK_MODEL_ID ? 'Amazon Bedrock' : 'Local trip rules',
    snapshots: table ? 'DynamoDB' : 'Local disk',
  }),
)
app.post('/api/mate', async (req, res) => {
  const input = question.safeParse(req.body)
  if (!input.success) return res.status(400).json({ error: 'Check your trip fields and question.' })
  const { trip, question: q, history, context } = input.data
  res.json(await respond(trip, q, history, context))
})
app.post('/api/share', async (req, res) => {
  const parsed = tripSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Invalid trip.' })
  const item = {
    id: randomUUID(),
    trip: parsed.data,
    expires: Math.floor(Date.now() / 1000) + 7 * 86400,
  }
  if (db) await db.send(new PutCommand({ TableName: table, Item: item }))
  else {
    await mkdir(dataDir, { recursive: true })
    await writeFile(dataDir + '/' + item.id + '.json', JSON.stringify(item), { flag: 'wx', mode: 0o600 })
  }
  res.status(201).json({ id: item.id })
})
app.get('/api/share/:id', async (req, res) => {
  const { id } = req.params
  if (!z.uuid().safeParse(id).success) return res.sendStatus(400)
  const item = db
    ? (await db.send(new GetCommand({ TableName: table, Key: { id }, ConsistentRead: true }))).Item
    : await readFile(dataDir + '/' + id + '.json', 'utf8')
        .then(JSON.parse)
        .catch((e) => {
          if (e.code !== 'ENOENT') throw e
        })
  if (!item || item.expires * 1000 < Date.now()) return res.sendStatus(404)
  res.set('Cache-Control', 'no-store').json(item.trip)
})
app.use('/api', (error, req, res, next) => {
  console.warn('API request failed', error.name)
  res.status(error.status ?? 500).json({ error: 'Could not process this request.' })
})
if (!process.argv.includes('--dev'))
  app.use(
    express.static('dist', {
      setHeaders: (res, path) => {
        if (!path.endsWith('.html')) res.set('Cache-Control', 'public, max-age=86400')
      },
    }),
  )
