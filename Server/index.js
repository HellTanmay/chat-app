import { createChat } from "./chat.js";
const { server } = createChat();
const port = Number(process.env.PORT || 4000);
server.listen(port, () => console.log("Chat listening on port", port));
