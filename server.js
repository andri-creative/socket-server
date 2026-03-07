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

const app = express()

// app.use(cors({
//   origin: process.env.FRONTEND_URL
// }))

app.use(cors())
app.use(express.static(".")) 
const server = http.createServer(app)

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET","POST"]
  }
})

/* AUTH MIDDLEWARE */
io.use((socket, next) => {
  const apiKey = socket.handshake.auth.apiKey
  if(apiKey !== process.env.SOCKET_API_KEY){
    return next(new Error("Invalid API KEY"))
  }
  next()
})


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

app.get("/", (req,res)=>{
  res.sendFile(path.join(__dirname, "index.html"))
})

// Route khusus untuk testing login (Mendapatkan Token)
app.get("/login", (req, res) => {
  const token = generateToken({ id: "user_" + Math.floor(Math.random() * 1000), name: "Test User" })
  res.json({ token })
})

server.listen(process.env.PORT, () => {
  console.log("Server running on port", process.env.PORT)
})