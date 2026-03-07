import express from "express"
import http from "http"
import { Server } from "socket.io"
import cors from "cors"
import dotenv from "dotenv"
import path from "path"
import { fileURLToPath } from "url"
import { socketAuth } from "./middleware/socketAuth.js"
import { generateToken } from "./auth.js"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config()

const PORT = process.env.PORT || 3000

// Cek Environment Variables wajib
if (!process.env.JWT_SECRET || !process.env.SOCKET_API_KEY) {
  console.warn("⚠️ PERINGATAN: JWT_SECRET atau SOCKET_API_KEY belum diatur di Environment Variables!")
}

const app = express()

// app.use(cors({
//   origin: process.env.FRONTEND_URL
// }))

app.use(cors())
app.use(express.static(".")) 
const server = http.createServer(app)

const io = new Server(server, {
  path: "/content",
  cors: {
    origin: "*",
    methods: ["GET","POST"]
  }
})

/* AUTH MIDDLEWARE */
io.use(socketAuth)

io.on("connection", (socket) => {

  console.log("User connected:", socket.user.id)

  socket.on("send_message", (data) => {

    io.emit("receive_message", {
      user: socket.user.id,
      message: data.message
    })

  })

  socket.on("disconnect", () => {
    console.log("User disconnected")
  })

})

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Socket.IO Server is running",
    socketPath: "/content"
  })
})

// Gunakan URL berbeda untuk melihat teks agar tidak konflik dengan Socket.io
app.get("/test-content", (req, res) => {
  res.send("<h1>Server is Live</h1><p>Gunakan path <b>/content</b> untuk koneksi Socket.io di client.</p>")
})

// Route khusus untuk testing login (Mendapatkan Token)
app.get("/login", (req, res) => {
  const token = generateToken({ id: "user_" + Math.floor(Math.random() * 1000), name: "Test User" })
  res.json({ token })
})

server.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server berjalan di http://0.0.0.0:${PORT}`)
  console.log(`🔧 Socket Path: /content`)
}).on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`❌ Error: Port ${PORT} sudah digunakan.`)
    process.exit(1)
  } else {
    console.error("❌ Server Error:", err)
  }
})

// Graceful Shutdown untuk Railway/Heroku
process.on("SIGTERM", () => {
  console.log("SIGTERM received. Shutting down gracefully...")
  server.close(() => {
    console.log("Process terminated.")
  })
})