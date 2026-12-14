// Kesalahan yang pesannya aman ditampilkan ke pengguna.
export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
