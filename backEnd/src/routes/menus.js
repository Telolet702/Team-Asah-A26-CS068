import { Router } from 'express'
import { db } from '../db.js'

export const menusRouter = Router()

menusRouter.get('/', async (_req, res) => {
  res.json(await db('menus').select('id', 'name', 'price', 'category', 'image').orderBy('id'))
})
