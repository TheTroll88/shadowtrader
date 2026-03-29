# ShadowTrader

Private encrypted Solana trading agent built with SolRouter SDK.

This project was built for the Solrouter bounty: "Ship With Encrypted AI".

## What It Does

ShadowTrader lets you run trading intelligence workflows while keeping your prompts private:

- Deep token analysis with market data + encrypted strategy output
- Wallet portfolio risk audits with encrypted inference
- Private strategy generation with BRAID reasoning
- Quick price checks and balance checks

Why this matters: your alpha is in your prompts. ShadowTrader encrypts prompts client-side before they leave your machine.

## Stack

- TypeScript + Node.js
- SolRouter Privacy SDK (`@solrouter/sdk`)
- SolRouter Agent API (`/agent`) for tool-augmented analysis
- Commander CLI + Ora spinner

## Setup

```bash
npm install
cp .env.example .env
```

Set your API key in `.env`:

```env
SOLROUTER_API_KEY=sk_solrouter_your_key_here
```

Build:

```bash
npm run build
```

## Usage

Check USDC credit balance:

```bash
npm run dev -- balance
```

Quick token price:

```bash
npm run dev -- price SOL
```

Deep encrypted token analysis:

```bash
npm run dev -- analyze BONK
```

Encrypted portfolio audit:

```bash
npm run dev -- audit <SOLANA_WALLET_ADDRESS>
```

Private strategy generation:

```bash
npm run dev -- strategy --market "SOL trending up, funding positive, BTC range-bound" --risk balanced
```

## Why Private Inference Makes Sense for Trading

Trading edge comes from proprietary research and execution logic. If prompts are stored server-side, strategy leaks are possible. ShadowTrader uses encrypted inference for sensitive analysis so:

- Prompt contents are encrypted before transport
- SolRouter backend routes ciphertext and cannot inspect prompts
- Decryption/processing occurs in isolated trusted execution flow

This allows real strategy work without exposing intent.

## Demo

The CLI output includes encryption status and privacy attestation IDs when available.

Suggested demo flow:

1. `balance`
2. `price SOL`
3. `analyze JUP`
4. `audit <wallet>`
5. `strategy --market ...`

## Project Structure

```text
src/
  client.ts                 # SolRouter SDK + agent wrappers
  index.ts                  # CLI entry
  commands/
    analyze.ts              # token analysis workflows
    portfolio.ts            # wallet risk audit workflows
    strategy.ts             # strategy generation workflows
```

## License

MIT
