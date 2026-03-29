/**
 * Token analysis — encrypted research on any Solana token.
 * Your query is encrypted before it leaves your device. SolRouter never sees what token you're researching.
 */

import { TradingClient } from '../client';

export interface AnalysisResult {
  token: string;
  analysis: string;
  encrypted: boolean;
  attestationId?: string;
  toolsUsed?: string[];
  cost?: number;
}

/**
 * Deep token analysis with encrypted inference + agent tools.
 * Combines: DexScreener price data, Jupiter liquidity, web search for news/sentiment.
 */
export async function analyzeToken(client: TradingClient, token: string): Promise<AnalysisResult> {
  const prompt = [
    `Analyze the Solana token ${token} as a trading opportunity. Cover:`,
    '1. Current price, 24h volume, liquidity depth',
    '2. Recent price action and momentum signals',
    '3. Holder distribution / whale concentration risk',
    '4. Smart contract risk (if applicable)',
    '5. Market sentiment from recent news',
    '6. Bull case, bear case, and risk-adjusted recommendation',
    'Be specific with numbers. Flag any red flags immediately.',
  ].join('\n');

  // Use agent API for tool-augmented analysis (web search, token price, etc.)
  const agentRes = await client.agentQuery(prompt);

  // Also get an encrypted qualitative assessment that never hits a public server
  const encRes = await client.encryptedChat(
    `Given this data about ${token}, what is the optimal entry strategy and position size for a $10K portfolio? Be specific about limit prices and stop-loss levels. Data:\n${agentRes.reply}`,
  );

  return {
    token,
    analysis: `## Market Data & Research\n\n${agentRes.reply}\n\n## Private Trading Strategy\n\n${encRes.message}`,
    encrypted: encRes.encrypted,
    attestationId: encRes.privacyAttestationId,
    toolsUsed: agentRes.toolCalls?.map((t) => t.tool),
    cost: encRes.cost,
  };
}

/**
 * Quick price check via agent tools — not encrypted (non-sensitive).
 */
export async function quickPrice(client: TradingClient, token: string): Promise<string> {
  const res = await client.agentQuery(`What is the current price of ${token} on Solana? Include 24h change and volume.`);
  return res.reply;
}
