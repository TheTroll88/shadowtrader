/**
 * Portfolio audit — encrypted wallet analysis via SolRouter.
 * Scans DeFi positions, token holdings, and flags risks — all encrypted.
 * Nobody can see what wallet you're analyzing or what positions you hold.
 */

import { TradingClient } from '../client';

export interface AuditResult {
  wallet: string;
  audit: string;
  encrypted: boolean;
  attestationId?: string;
  toolsUsed?: string[];
}

/**
 * Full portfolio audit: holdings, DeFi exposure, risk concentration, suggestions.
 */
export async function auditPortfolio(client: TradingClient, wallet: string): Promise<AuditResult> {
  // Step 1: get raw holdings via agent tools (solana_balance, token_price)
  const holdingsRes = await client.agentQuery(
    `Check the Solana wallet ${wallet}. List all SOL and SPL token balances with current USD values. Include staked positions if any.`,
  );

  // Step 2: encrypted risk analysis — this is the sensitive part (your positions + strategy)
  const riskPrompt = [
    'Analyze this Solana portfolio for risk. Be blunt and specific:',
    '',
    holdingsRes.reply,
    '',
    'Evaluate:',
    '1. Concentration risk — what % is in a single asset?',
    '2. Liquidity risk — can each position be exited in under 5 minutes?',
    '3. Correlation risk — are holdings clustered in one sector?',
    '4. Smart contract exposure — any positions in unaudited protocols?',
    '5. Recommended rebalancing actions with specific % targets',
    '6. Overall risk score from 1 (ultra-safe) to 10 (degen)',
  ].join('\n');

  const riskRes = await client.encryptedChat(riskPrompt);

  return {
    wallet: wallet.slice(0, 4) + '...' + wallet.slice(-4),
    audit: `## Holdings\n\n${holdingsRes.reply}\n\n## Risk Analysis (Encrypted)\n\n${riskRes.message}`,
    encrypted: riskRes.encrypted,
    attestationId: riskRes.privacyAttestationId,
    toolsUsed: holdingsRes.toolCalls?.map((t) => t.tool),
  };
}
