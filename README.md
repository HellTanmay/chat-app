# Chat

A single shared room built with React, Vite, Express and Socket.IO. Use Node.js 24 or newer with npm. Tested on Node 26.15.1. Run all commands from the repository root.

## Development

    npm ci
    npm run dev

Open the Vite URL (normally http://localhost:5173) in two tabs. Edit the display name in the header and press Enter to send. The Vite proxy forwards Socket.IO to port 4000. Leave PORT unset for development.

## Test and serve

    npm test
    npm run build
    npm start

Open http://localhost:4000. Express serves the compiled frontend and Socket.IO on one port. Set PORT to override it. GET /health reports server availability.

## Scope

Each tab counts as one connection. Names are self-selected and saved locally on send. A reload starts a new connection. The server retains the latest 100 messages in memory until restart. Messages are limited to 2,000 UTF-16 code units and 10 sends per connection per five seconds. Anyone who can reach the service can join, choose any name and read recent messages. Use a trusted network. Add authentication, HTTPS and appropriate access controls before public use.

## Files

- chat-application/src/main.jsx contains the chat UI and client event handlers.
- chat-application/src/index.css controls responsive layout and styling.
- Server/chat.js defines the HTTP and Socket.IO behavior.
- Server/test.js exercises two real Socket.IO clients.
