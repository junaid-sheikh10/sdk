// The shape of one message. "export" lets users import it.
export type ChatMessage = {
  role: 'system' | 'user' | 'assistant'; // only these three words are allowed
  content: string;
};

export class ChatResponse {
  #text: string; // "#" makes it private: users can't touch it
  constructor(text: string) {
    this.#text = text;
  }

  getContent(): string {
    return this.#text;
  }
}

// The part of the server's JSON answer that we read.
type ChatApiResponse = {
  choices?: { message?: { content?: string } }[];
};

export class ChatClient {
  #baseUrl: string;

  constructor({ baseUrl }: { baseUrl: string }) {
    this.#baseUrl = baseUrl;
  }

  async chat({ messages }: { messages: ChatMessage[] }): Promise<ChatResponse> {
    if (!messages?.length) {
      throw new Error('messages must contain at least one message');
    }

    const data = await this.#sendRequest(messages);
    const content = data.choices?.[0]?.message?.content;
    if (typeof content !== 'string') {
      throw new Error('Chat response did not contain an answer');
    }

    return new ChatResponse(content);
  }

  // "#" makes this method private, also while the program runs.
  async #sendRequest(messages: ChatMessage[]): Promise<ChatApiResponse> {
    let response: Response;
    try {
      response = await fetch(`${this.#baseUrl}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }),
      });
    } catch (error) {
      throw new Error('Could not reach the chat servicessssss', { cause: error });
    }

    // fetch does not throw for 4xx/5xx, so we have to check ourselves.
    if (!response.ok) {
      throw new Error(`Chat request failed with status ${response.status}`);
    }

    return (await response.json()) as ChatApiResponse;
  }
}
