import { createServer, type ServerResponse } from 'node:http';

const HOST = '127.0.0.1'; // only this computer can reach the server
const PORT = 3000;

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

const server = createServer(async (req, res) => {
  if (req.method !== 'POST' || req.url !== '/chat') {
    sendJson(res, 404, { error: 'Not found' });
    return;
  }

  try {
    // The body arrives in chunks, so collect them before parsing.
    const chunks: Buffer[] = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    const { messages } = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    const lastMessage = messages.at(-1).content;

    sendJson(res, 200, {
      choices: [
        { message: { role: 'assistant', content: `You said: ${lastMessage}` } },
      ],
    });
  } catch {
    // Invalid JSON or no messages: the caller's mistake, so 400.
    sendJson(res, 400, { error: 'Body must be JSON with a messages list' });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Fake server running on http://${HOST}:${PORT}`);
});
