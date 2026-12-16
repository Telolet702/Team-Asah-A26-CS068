import { Router } from 'express'
import { requireCashier } from '../auth.js'
import { HttpError } from '../errors.js'
import { salesReport } from '../services/reports.js'
import { parseDate } from '../validation.js'

export const reportsRouter = Router()

const MAX_RANGE_MS = 366 * 24 * 60 * 60 * 1000

reportsRouter.get('/sales', requireCashier, async (req, res) => {
  const from = parseDate(req.query.from)
  const to = parseDate(req.query.to)
  const range = Date.parse(to) - Date.parse(from)
  if (range < 0) throw new HttpError(400, 'Tanggal awal tidak boleh setelah tanggal akhir.')
  if (range >= MAX_RANGE_MS) throw new HttpError(400, 'Rentang laporan maksimal 366 hari.')
  res.json(await salesReport({ from, to }))
})
