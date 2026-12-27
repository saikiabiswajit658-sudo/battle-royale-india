
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: { origin: "*" }
});

app.get("/", (req, res) => {
  res.send("Battle Royale India Server Online!");
});

const rooms = new Map();

io.on("connection", (socket) => {
  socket.on("joinGame", () => {
    let room = [...rooms.values()].find(
      r => r.players.length < 50
    );

    if (!room) {
      room = {
        id: "room-" + Date.now(),
        players: []
      };
      rooms.set(room.id, room);
    }

    socket.join(room.id);
    room.players.push({
      id: socket.id,
      x: 0,
      z: 0,
      health: 100
    });

    io.to(room.id).emit("players", room.players);
  });

  socket.on("move", (data) => {
    for (const room of rooms.values()) {
      const player = room.players.find(
        p => p.id === socket.id
      );
      if (player) {
        player.x = Number(data.x) || 0;
        player.z = Number(data.z) || 0;
        io.to(room.id).emit("players", room.players);
      }
    }
  });

  socket.on("disconnect", () => {
    for (const room of rooms.values()) {
      room.players = room.players.filter(
        p => p.id !== socket.id
      );
      io.to(room.id).emit("players", room.players);
      if (room.players.length === 0) {
        rooms.delete(room.id);
      }
    }
  });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, "0.0.0.0", () => {
  console.log("Battle Royale server running on " + PORT);
});
