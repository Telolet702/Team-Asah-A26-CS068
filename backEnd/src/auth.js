import { HttpError } from './errors.js'
import { isSessionValid } from './services/auth.js'

export const bearerToken = (req) => /^Bearer (\S+)$/i.exec(req.get('Authorization') ?? '')?.[1]

// Dipasang pada endpoint yang hanya boleh dipakai kasir.
export async function requireCashier(req, _res, next) {
  const token = bearerToken(req)
  if (!token || !(await isSessionValid(token))) {
    throw new HttpError(401, 'Sesi berakhir. Silakan masuk kembali.')
  }
  next()
}
