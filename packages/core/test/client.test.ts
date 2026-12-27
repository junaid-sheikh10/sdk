import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChatClient, type ChatMessage } from '../src/client.ts';

const messages: ChatMessage[] = [{ role: 'user', content: 'Hello!' }];

describe('ChatClient', () => {
  const fetchMock = vi.fn<typeof fetch>();
  const client = new ChatClient({ baseUrl: 'http://fake.test' });

  beforeEach(() => {
    fetchMock.mockReset(); // forget calls and answers from the previous test
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals(); // put the real fetch back
  });

  it('returns the text of a normal answer', async () => {
    fetchMock.mockResolvedValue(
      Response.json({
        choices: [{ message: { role: 'assistant', content: 'Hi there' } }],
      }),
    );

    const response = await client.chat({ messages });

    expect(response.getContent()).toBe('Hi there');
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      'http://fake.test/chat',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ messages }),
      }),
    );
  });

  it('throws for empty messages without calling fetch', async () => {
    await expect(client.chat({ messages: [] })).rejects.toThrow(
      'messages must contain at least one message',
    );

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('throws a clear error with the original as cause when fetch fails', async () => {
    const original = new TypeError('fetch failed');
    fetchMock.mockRejectedValue(original);

    const error = await client.chat({ messages }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(Error);
    expect((error as Error).message).toBe('Could not reach the chat service');
    expect((error as Error).cause).toBe(original);
  });

  it('throws a clear error when the answer has no text', async () => {
    fetchMock.mockResolvedValue(Response.json({ choices: [] }));

    await expect(client.chat({ messages })).rejects.toThrow(
      'Chat response did not contain an answer',
    );
  });

  it('throws a clear error on status 500', async () => {
    // The body looks fine on purpose: only the status says something is wrong.
    fetchMock.mockResolvedValue(
      Response.json(
        { choices: [{ message: { content: 'Hi there' } }] },
        { status: 500 },
      ),
    );

    await expect(client.chat({ messages })).rejects.toThrow(
      'Chat request failed with status 500',
    );
  });
});
