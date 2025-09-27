import { Elysia, t } from 'elysia';
import { cors } from '@elysiajs/cors';
import { PrismaClient } from '@prisma/client';
import { createServer } from 'node:http'

const prisma = new PrismaClient()

const db = new PrismaClient();

const app = new Elysia()
  .get('/', () => 'Hello Elysia')

  // Получить задачи
  .get('/tasks', async () => {
    return await db.task.findMany();
  })

  //  Создать задачу
  .post(
    '/tasks',
    async ({ body }) => {
      return await db.task.create({
        data: body,
      });
    },
    {
      // Валидация входящих данных
      body: t.Object({
        title: t.String(),
        content: t.Optional(t.String()), // Необязательное поле
      }),
    }
  )

  .put(
    '/tasks/:id',
    async ({ params, body }) => {
      return await db.task.update({
        where: { id: Number(params.id) },
        data: body,
      });
    },
    {
 
      params: t.Object({
        id: t.Numeric(),
      }),
      body: t.Object({
        title: t.String(),
        content: t.Optional(t.String()),
      }),
    }
  )

  .delete(
    '/tasks/:id',
    async ({ params }) => {
      return await db.task.delete({
        where: { id: Number(params.id) },
      });
    },
    {
 
      params: t.Object({
        id: t.Numeric(),
      }),
    }
  )

  const server = createServer(async (req, res) => {
  try {
    // Fetch Request
    const request = new Request(`http://${req.headers.host}${req.url}`, {
      method: req.method,
      headers: new Headers(req.headers as any),
    })
    const response = await app.handle(request)
    
    res.statusCode = response.status
    response.headers.forEach((value, key) => {
      res.setHeader(key, value)
    })
const text = await response.text()
    res.end(text)

  } catch (error) {
    console.error('Error:', error)
    res.statusCode = 500
    res.end('Server Error')
  }
})

    const port = 8080
server.listen(port, () => {
  console.log(`🦊 Server is running at http://localhost:8080`)
})