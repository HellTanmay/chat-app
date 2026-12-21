import express from "express";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { Server } from "socket.io";
import { resolve } from "node:path";

export function createChat() {
  const app = express();
  const server = createServer(app);
  const io = new Server(server, { maxHttpBufferSize: 16384 });
  const history = [];
  app.use(
    express.static(resolve(import.meta.dirname, "../chat-application/dist")),
  );
  app.get("/health", (_, res) => res.json({ ok: true }));
  const presence = () => io.emit("online", io.of("/").sockets.size);
  io.on("connection", (socket) => {
    socket.emit("history", history);
    presence();
    socket.on("disconnect", presence);
    let recent = [];
    socket.on("chat", (data, ack) => {
      if (typeof ack !== "function") return;
      const name = typeof data?.name === "string" ? data.name.trim() : "";
      const text = typeof data?.text === "string" ? data.text.trim() : "";
      if (!name || name.length > 24 || !text || text.length > 2000)
        return ack("Check your name and message length.");
      const time = Date.now();
      recent = recent.filter((t) => time - t < 5000);
      if (recent.length >= 10)
        return ack("Please wait a few seconds before sending again.");
      recent.push(time);
      const message = { id: randomUUID(), sender: socket.id, name, text, time };
      history.push(message);
      if (history.length > 100) history.shift();
      io.emit("message", message);
      ack(null);
    });
  });
  return { server, io };
}
