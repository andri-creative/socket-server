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

const PORT = process.env.PORT || 8080
const SOCKET_KEY = process.env.SOCKET_API_KEY
const JWT_SECRET = process.env.JWT_SECRET

// LOG DEBUG UNTUK RAILWAY (Penting!)
console.log("--- RAILWAY DEPLOYMENT DEBUG ---")
console.log("Port Binding:", PORT)
console.log("Variabel SOCKET_API_KEY terdeteksi:", SOCKET_KEY ? "✅ YA" : "❌ TIDAK")
console.log("Variabel JWT_SECRET terdeteksi:", JWT_SECRET ? "✅ YA" : "❌ TIDAK")
console.log("--------------------------------")

const app = express() 

// Middleware
app.use(cors())
app.use(express.static("."))

const server = http.createServer(app)

// Inisialisasi Socket.io dengan Path Kustom
const io = new Server(server, {
  path: "/content",
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
})

// Gunakan Middleware Auth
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

// Rute HTTP
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Socket.IO Server is running",
    socketPath: "/content",
    debug: {
        port: PORT,
        env_auth: !!JWT_SECRET
    }
  })
})

app.get("/test-content", (req, res) => {
  res.send("<h1>Server is Live</h1><p>Gunakan path <b>/content</b> untuk koneksi Socket.io.</p>")
})

app.get("/login", (req, res) => {
  const token = generateToken({ id: "user_" + Math.floor(Math.random() * 1000), name: "Test User" })
  res.json({ token })
})

// Jalankan Server (Binding ke 0.0.0.0 wajib untuk Railway)
server.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server berjalan di http://0.0.0.0:${PORT}`)
}).on("error", (err) => {
  console.error("❌ Gagal menjalankan server:", err.message)
})

// Graceful Shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM received. Cleaning up...")
  server.close(() => {
    process.exit(0)
  })
})