// app.js
const express = require('express');
const path = require('path');
const EventEmitter = require('events');

const port = process.env.PORT || 3000;
const app = express();
const chatEmitter = new EventEmitter();

/** Plain text */
function respondText(req, res) {
  res.setHeader('Content-Type', 'text/plain');
  res.end('hi');
}

/** JSON (uses Express helper) */
function respondJson(req, res) {
  res.json({ text: 'hi', numbers: [1, 2, 3] });
}

/** Echo variations of ?input= */
function respondEcho(req, res) {
  const { input = '' } = req.query;
  res.json({
    normal: input,
    shouty: input.toUpperCase(),
    charCount: input.length,
    backwards: input.split('').reverse().join(''),
  });
}

/** Serve chat.html */
function chatApp(req, res) {
  res.sendFile(path.join(__dirname, 'chat.html'));
}

/** Receive chat message via query param */
function respondChat(req, res) {
  const { message = '' } = req.query;
  if (message.trim()) chatEmitter.emit('message', message.trim());
  res.end();
}

/** SSE stream broadcasting chat messages */
function respondSSE(req, res) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Connection': 'keep-alive',
    'Cache-Control': 'no-cache',
  });
  res.write(`data: Connected to chat stream\n\n`);

  const onMessage = (message) => res.write(`data: ${message}\n\n`);
  chatEmitter.on('message', onMessage);

  res.on('close', () => {
    chatEmitter.off('message', onMessage);
  });
}

// serve static files from /public (for chat.js)
app.use(express.static(path.join(__dirname, 'public')));

// routes
app.get('/', chatApp);      // chat UI
app.get('/json', respondJson);
app.get('/echo', respondEcho);

// chat endpoints
app.get('/chat', respondChat); // send
app.get('/sse', respondSSE);   // receive stream

app.listen(port, () => {
  console.log(`Listening on http://localhost:${port}`);
});
