import test from "node:test";
import assert from "node:assert/strict";
import { io as client } from "socket.io-client";
import { createChat } from "./chat.js";
const next = (socket, event) =>
  new Promise((resolve) => socket.once(event, resolve));
test(
  "delivery, validation, throttling and reconnect history",
  { timeout: 10000 },
  async (t) => {
    const { io, server } = createChat();
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const url = "http://127.0.0.1:" + server.address().port;
    const a = client(url),
      b = client(url);
    t.after(() => {
      a.close();
      b.close();
      io.close();
    });
    await Promise.all([next(a, "history"), next(b, "history")]);
    const send = (text) =>
      a.timeout(2000).emitWithAck("chat", { name: "Alex", text });
    assert.ok(await send("  "));
    assert.ok(await send("x".repeat(2001)));
    const delivery = next(b, "message");
    assert.equal(await send(" hello "), null);
    const message = await delivery;
    assert.equal(message.text, "hello");
    assert.equal(message.sender, a.id);
    b.disconnect();
    for (let i = 0; i < 9; i++) assert.equal(await send("test"), null);
    assert.match(await send("limited"), /wait/);
    b.connect();
    const history = await next(b, "history");
    assert.equal(history.length, 10);
    assert.deepEqual(history[0], message);
  },
);
