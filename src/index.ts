import 'dotenv/config';
import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { TradingClient } from './client';
import { analyzeToken, quickPrice } from './commands/analyze';
import { auditPortfolio } from './commands/portfolio';
import { buildStrategy } from './commands/strategy';

const program = new Command();

program
  .name('shadowtrader')
  .description('Private encrypted Solana trading agent powered by SolRouter')
  .version('1.0.0');

function requireApiKey(): string {
  const apiKey = process.env.SOLROUTER_API_KEY;
  if (!apiKey) {
    console.error(chalk.red('Missing SOLROUTER_API_KEY in environment.'));
    console.error(chalk.yellow('Copy .env.example to .env and set your key.'));
    process.exit(1);
  }
  return apiKey;
}

function getClient(): TradingClient {
  const apiKey = requireApiKey();
  const baseUrl = process.env.SOLROUTER_BASE_URL;
  return new TradingClient(apiKey, baseUrl);
}

program
  .command('balance')
  .description('Check SolRouter USDC credits')
  .action(async () => {
    const client = getClient();
    const spin = ora('Checking balance...').start();
    try {
      const bal = await client.getBalance();
      spin.succeed('Balance fetched');
      console.log(chalk.cyan(`USDC Credits: ${bal.formatted}`));
    } catch (err) {
      spin.fail('Failed to fetch balance');
      console.error(err);
      process.exit(1);
    } finally {
      client.cleanup();
    }
  });

program
  .command('price')
  .description('Quick token price check')
  .argument('<token>', 'Token symbol or mint address')
  .action(async (token: string) => {
    const client = getClient();
    const spin = ora(`Fetching price for ${token}...`).start();
    try {
      const out = await quickPrice(client, token);
      spin.succeed('Price fetched');
      console.log(out);
    } catch (err) {
      spin.fail('Failed to fetch price');
      console.error(err);
      process.exit(1);
    } finally {
      client.cleanup();
    }
  });

program
  .command('analyze')
  .description('Deep encrypted token analysis')
  .argument('<token>', 'Token symbol or mint address')
  .action(async (token: string) => {
    const client = getClient();
    const spin = ora(`Running encrypted analysis for ${token}...`).start();
    try {
      const result = await analyzeToken(client, token);
      spin.succeed('Analysis complete');
      console.log(chalk.green('\n=== SHADOWTRADER ANALYSIS ===\n'));
      console.log(result.analysis);
      console.log(chalk.cyan(`\nEncrypted: ${result.encrypted ? 'yes' : 'no'}`));
      if (result.attestationId) {
        console.log(chalk.cyan(`Attestation: ${result.attestationId}`));
      }
      if (result.toolsUsed?.length) {
        console.log(chalk.gray(`Tools: ${result.toolsUsed.join(', ')}`));
      }
    } catch (err) {
      spin.fail('Analysis failed');
      console.error(err);
      process.exit(1);
    } finally {
      client.cleanup();
    }
  });

program
  .command('audit')
  .description('Encrypted portfolio risk audit')
  .argument('<wallet>', 'Solana wallet address')
  .action(async (wallet: string) => {
    const client = getClient();
    const spin = ora(`Auditing wallet ${wallet.slice(0, 4)}...${wallet.slice(-4)}...`).start();
    try {
      const result = await auditPortfolio(client, wallet);
      spin.succeed('Audit complete');
      console.log(chalk.green('\n=== PORTFOLIO AUDIT ===\n'));
      console.log(result.audit);
      console.log(chalk.cyan(`\nEncrypted: ${result.encrypted ? 'yes' : 'no'}`));
      if (result.attestationId) {
        console.log(chalk.cyan(`Attestation: ${result.attestationId}`));
      }
    } catch (err) {
      spin.fail('Audit failed');
      console.error(err);
      process.exit(1);
    } finally {
      client.cleanup();
    }
  });

program
  .command('strategy')
  .description('Generate a private trading strategy')
  .requiredOption('-m, --market <context>', 'Market context text')
  .option('-r, --risk <profile>', 'Risk profile: conservative|balanced|aggressive', 'balanced')
  .action(async (options: { market: string; risk: string }) => {
    const client = getClient();
    const risk = (options.risk || 'balanced') as 'conservative' | 'balanced' | 'aggressive';
    const spin = ora(`Building ${risk} strategy...`).start();
    try {
      const result = await buildStrategy(client, options.market, risk);
      spin.succeed('Strategy generated');
      console.log(chalk.green('\n=== PRIVATE STRATEGY ===\n'));
      console.log(result.strategy);
      console.log(chalk.cyan(`\nEncrypted: ${result.encrypted ? 'yes' : 'no'}`));
      if (result.attestationId) {
        console.log(chalk.cyan(`Attestation: ${result.attestationId}`));
      }
    } catch (err) {
      spin.fail('Strategy generation failed');
      console.error(err);
      process.exit(1);
    } finally {
      client.cleanup();
    }
  });

program.parseAsync(process.argv).catch((err) => {
  console.error(chalk.red('Unhandled CLI error:'), err);
  process.exit(1);
});
