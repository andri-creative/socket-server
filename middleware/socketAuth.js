import { verifyToken } from "../auth.js"

export function socketAuth(socket, next) {

  const apiKey = socket.handshake.auth.apiKey
  const token = socket.handshake.auth.token

  if (apiKey !== process.env.SOCKET_API_KEY) {
    return next(new Error("Invalid API KEY"))
  }

  const user = verifyToken(token)

  if (!user) {
    return next(new Error("Unauthorized"))
  }

  socket.user = user

  next()
}