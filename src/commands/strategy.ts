/**
 * Private strategy generation using SolRouter encrypted inference.
 * Useful for keeping trading playbooks confidential.
 */

import { TradingClient } from '../client';

export interface StrategyResult {
  strategy: string;
  encrypted: boolean;
  attestationId?: string;
  cost?: number;
}

/**
 * Build a strategy with strict risk controls.
 */
export async function buildStrategy(
  client: TradingClient,
  marketContext: string,
  riskProfile: 'conservative' | 'balanced' | 'aggressive',
): Promise<StrategyResult> {
  const prompt = [
    `Create a ${riskProfile} Solana trading strategy using this market context:`,
    marketContext,
    '',
    'Output format:',
    '1. Thesis (2-3 sentences)',
    '2. Setup checklist',
    '3. Entry conditions',
    '4. Exit conditions',
    '5. Stop loss rules',
    '6. Position sizing formula',
    '7. Invalidations',
    '8. Post-trade review template',
    'Be specific and practical. No vague advice.',
  ].join('\n');

  const res = await client.braidChat(prompt, true);

  return {
    strategy: res.message,
    encrypted: res.encrypted,
    attestationId: res.privacyAttestationId,
    cost: res.cost,
  };
}
