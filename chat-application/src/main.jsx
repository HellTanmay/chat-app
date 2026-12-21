import { createRoot } from "react-dom/client";
import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import { MessagesSquare, Send, Hash, UserRound } from "lucide-react";
import "./index.css";

const socket = io({ autoConnect: false });
const clock = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
});
function Chat() {
  const [messages, setMessages] = useState([]);
  const [online, setOnline] = useState(0);
  const [name, setName] = useState(
    () =>
      localStorage.getItem("chat-name") ??
      "Guest " + Math.floor(Math.random() * 9000 + 1000),
  );
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const log = useRef(null);
  const mine = useRef(new Set());
  useEffect(() => {
    socket.on("connect", () => mine.current.add(socket.id));
    socket.on("disconnect", () => setOnline(0));
    socket.on("online", setOnline);
    socket.on("history", setMessages);
    socket.on("message", (m) => setMessages((list) => [...list.slice(-99), m]));
    socket.connect();
    return () => {
      socket.off();
      socket.disconnect();
    };
  }, []);
  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight;
  }, [messages]);
  function send(e) {
    e.preventDefault();
    if (!socket.connected || busy || !name.trim() || !text.trim()) return;
    localStorage.setItem("chat-name", name.trim());
    setBusy(true);
    setError("");
    socket.timeout(6000).emit("chat", { name, text }, (timeout, reason) => {
      setBusy(false);
      if (timeout || reason)
        setError(
          reason ||
            "Delivery uncertain. Check the conversation before retrying.",
        );
      else setText("");
    });
  }
  return (
    <main>
      <header>
        <div className="logo">
          <MessagesSquare />
        </div>
        <h1>Chat</h1>
        <label>
          <UserRound size={17} />
          <input
            aria-label="Display name"
            placeholder="Display name"
            value={name}
            maxLength={24}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
      </header>
      <section>
        <Hash size={19} /> General{" "}
        <small role="status" className={online ? "live" : ""}>
          {online ? online + " online" : "Connecting…"}
        </small>
      </section>
      <div className="log" ref={log} role="log" aria-label="Conversation">
        {!messages.length && (
          <div className="empty">
            <MessagesSquare size={44} />
            <h2>Welcome to General</h2>
            <p>Everyone in this room can see your messages.</p>
          </div>
        )}
        {messages.map((m) => (
          <article
            key={m.id}
            className={mine.current.has(m.sender) ? "mine" : ""}
          >
            <b>{m.name}</b>{" "}
            <time title={new Date(m.time).toLocaleString()}>
              {clock.format(m.time)}
            </time>
            <p>{m.text}</p>
          </article>
        ))}
      </div>
      <footer>
        {error && <p role="alert">{error}</p>}
        <form onSubmit={send}>
          <input
            aria-label="Message"
            placeholder="Message #general"
            maxLength={2000}
            value={text}
            readOnly={busy}
            onChange={(e) => setText(e.target.value)}
          />
          <button
            aria-label="Send message"
            disabled={!online || busy || !text.trim() || !name.trim()}
          >
            <Send size={19} />
          </button>
        </form>
      </footer>
    </main>
  );
}
createRoot(document.getElementById("root")).render(<Chat />);
