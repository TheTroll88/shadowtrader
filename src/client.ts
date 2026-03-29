/**
 * SolRouter client wrapper — handles both encrypted SDK chat and agent API calls.
 * All trading intelligence queries are encrypted by default via Arcium RescueCipher.
 */

import type { ChatOptions, ChatResponse } from '@solrouter/sdk';

interface SolRouterLike {
  chat(prompt: string, options?: ChatOptions): Promise<ChatResponse>;
  getBalance(): Promise<{ balance: number; balanceFormatted: string }>;
  clearSession(): void;
}

export interface AgentResponse {
  success: boolean;
  reply: string;
  toolCalls?: Array<{ tool: string; args: Record<string, string> }>;
  iterations?: number;
  skillGraph?: {
    nodesTraversed: string[];
    relevanceScore: number;
  };
}

export interface TokenPriceData {
  symbol: string;
  price: number;
  volume24h: number;
  liquidity: number;
  marketCap: number;
  priceChange24h: number;
}

const AGENT_BASE = 'https://api.solrouter.com';

export class TradingClient {
  private sdk: SolRouterLike | null = null;
  private sdkReady: Promise<void>;
  private apiKey: string;
  private baseUrl?: string;

  constructor(apiKey: string, baseUrl?: string) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl;
    this.sdkReady = this.initSdk();
  }

  private async initSdk(): Promise<void> {
    // Dynamic import forces Node to use the ESM export condition from @solrouter/sdk.
    const mod = await import('@solrouter/sdk');
    const SolRouterCtor = mod.SolRouter as unknown as {
      new (config: { apiKey: string; baseUrl?: string; encrypted?: boolean }): SolRouterLike;
    };
    this.sdk = new SolRouterCtor({
      apiKey: this.apiKey,
      baseUrl: this.baseUrl,
      encrypted: true,
    });
  }

  private async getSdk(): Promise<SolRouterLike> {
    await this.sdkReady;
    if (!this.sdk) {
      throw new Error('SolRouter SDK failed to initialize');
    }
    return this.sdk;
  }

  /**
   * Encrypted chat — prompt is encrypted client-side before leaving the device.
   * Use for sensitive trading queries where the question itself is alpha.
   */
  async encryptedChat(prompt: string, options?: Partial<ChatOptions>): Promise<ChatResponse> {
    const sdk = await this.getSdk();
    return sdk.chat(prompt, {
      model: 'gpt-oss-20b',
      encrypted: true,
      ...options,
    });
  }

  /**
   * BRAID-guided encrypted chat — structured reasoning with execution trace.
   * Better for complex multi-step analysis.
   */
  async braidChat(prompt: string, includeTrace = false): Promise<ChatResponse> {
    const sdk = await this.getSdk();
    return sdk.chat(prompt, {
      model: 'gpt-oss-20b',
      encrypted: true,
      reasoning: 'braid',
      braidOptions: { includeTrace },
    });
  }

  /**
   * Agent call — tool-augmented analysis (web search, token prices, swap quotes, etc.)
   * Uses SolRouter's agent framework with built-in Solana tools.
   */
  async agentQuery(prompt: string, model = 'gpt-oss:20b'): Promise<AgentResponse> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60_000);

    try {
      const res = await fetch(`${AGENT_BASE}/agent`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ prompt, model, useTools: true }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Agent API ${res.status}: ${text}`);
      }

      return (await res.json()) as AgentResponse;
    } finally {
      clearTimeout(timeout);
    }
  }

  /**
   * Check account balance (USDC credits).
   */
  async getBalance(): Promise<{ balance: number; formatted: string }> {
    const sdk = await this.getSdk();
    const bal = await sdk.getBalance();
    return { balance: bal.balance, formatted: bal.balanceFormatted };
  }

  /**
   * Clean up encryption session.
   */
  cleanup(): void {
    if (this.sdk) {
      this.sdk.clearSession();
    }
  }
}
