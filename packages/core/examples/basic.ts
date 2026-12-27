import { ChatClient } from '../src/client.ts';

const client = new ChatClient({ baseUrl: 'http://127.0.0.1:3000' });

const response = await client.chat({
 messages: [
    { role: 'user', content: "hello what's up?" },
    { role: 'assistant', content: "I'm fine, thanks for asking!" },
    { role: 'user', content: "" },
  ],
});

console.log(response.getContent());
