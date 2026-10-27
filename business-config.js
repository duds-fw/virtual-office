'use strict';
/**
 * business-config.js — the parameters of the Virtual Stockbroker Company.
 *
 * This file is the single source of truth for everything the business decides:
 * how much simulated capital exists, which markets are traded, what the hard
 * risk limits are, what a trade costs, and how often the office reports.
 *
 * Two properties matter more than the numbers themselves.
 *
 * 1. **The limits are here, not in a prompt.** An AI agent cannot talk its way
 *    past a limit, because no agent is allowed to write this file: the risk
 *    engine reads it, and the risk engine is deterministic code. Changing a
 *    limit is a deliberate edit that shows up in version control.
 *
 * 2. **One place to look.** The risk engine, the portfolio, the backtester,
 *    the intake and the report all read the same numbers, so the risk the
 *    owner is told about is the risk that is actually enforced.
 */

const CAPITAL_IDR = 1_000_000;

/**
 * The standing mandate: what the office is for, in the office's own words.
 *
 * The autopilot tick puts this in front of the orchestrator every hour, so it
 * is written to be read by an agent with no memory of the last tick: what the
 * business is, what it may and may not do, and what "done" looks like.
 */
const MANDATE = {
  name: 'Virtual Stockbroker Company',
  purpose:
    'Run an autonomous trading and investment research business that grows the owner\'s capital ' +
    'while preserving it. Research first, validate second, execute third, and never let an agent ' +
    'talk its way past a risk limit.',
  operatingRules: [
    'The office is never idle: standing work is booked every business day from the trading calendar.',
    'Every position is sized from the portfolio\'s net asset value, never from a guess.',
    'No order is placed until the deterministic risk engine has approved it.',
    'A strategy is promoted only after independent validation, and only into simulated trading.',
    'Real capital, live brokers and real-money credentials stay out of reach until the owner ' +
      'separately authorizes them. Nothing in this office may enable them.',
    'Failed checks, rejected orders, losses and incidents are reported, never hidden.',
  ],
  boundaries: {
    liveTrading: false,
    realCapital: false,
    externalPublishing: false,
    note:
      'The company is an AI research and simulated-trading organization. It is not a licensed ' +
      'broker, investment adviser or fund manager, and does not present itself as one.',
  },
};

/**
 * The traded universe.
 *
 * Four market families are in scope. Each names the provider adapter that
 * serves it, so a market without a working feed is visibly disabled instead
 * of quietly empty. `provider` values map to the adapters in market-data.js.
 */
const MARKETS = {
  equities: {
    label: 'US Equities',
    provider: 'nasdaq',
    assetClass: 'stocks',
    currency: 'USD',
    symbols: ['AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'META', 'JPM', 'XOM'],
  },
  etfs: {
    label: 'US ETFs',
    provider: 'nasdaq',
    assetClass: 'etf',
    currency: 'USD',
    symbols: ['SPY', 'QQQ', 'IWM', 'XLK', 'XLE', 'GLD'],
  },
  indices: {
    label: 'Equity Indices',
    provider: 'nasdaq',
    assetClass: 'index',
    currency: 'USD',
    // The only index series the Nasdaq public feed serves under these names.
    // Broad index exposure the office cannot read directly (S&P 500, Dow) is
    // reached through its ETFs (SPY, QIQ) rather than through a proxy series
    // that would not be the index.
    symbols: ['COMP', 'NDX'],
  },
  fx: {
    label: 'Foreign Exchange',
    provider: 'frankfurter',
    currency: 'USD',
    // Each symbol is a currency; the pair is that currency against USD and is
    // quoted as USD per one unit of the currency.
    quote: 'USD',
    symbols: ['EUR', 'JPY', 'GBP', 'SGD', 'AUD'],
  },
  crypto: {
    label: 'Digital Assets (spot)',
    provider: 'binance',
    currency: 'USDT',
    symbols: ['BTCUSDT', 'ETHUSDT', 'SOLUSDT'],
  },
  futures: {
    label: 'Futures',
    provider: 'binance_perp',
    currency: 'USDT',
    symbols: ['BTCUSDT', 'ETHUSDT'],
    // Traditional futures (crude, metals, index futures) have no keyless
    // feed this host can reach. The adapter is written and wired, but it stays
    // off until the owner supplies one provider key. The office reports this
    // as an open gap rather than substituting a proxy for the real contract.
    traditional: {
      provider: 'alphavantage',
      enabled: false,
      symbols: [],
      requires: 'ALPHAVANTAGE_API_KEY',
      note: 'Traditional futures feed needs one provider key; crypto perpetuals are trading today.',
    },
  },
};

/**
 * The business's definition of done.
 *
 * These are the claims that say the office is doing its job. Each one is a
 * single falsifiable sentence, so it can be answered with evidence or with a
 * refusal — a goal cannot. The office's own pipeline requires this checklist
 * before a project may leave triage, and a standing project without one would
 * be a project nobody could ever accept.
 */
const ACCEPTANCE = [
  {
    id: 'ac_digest',
    text: 'The owner receives a daily digest report on the owner channel on every business day.',
  },
  {
    id: 'ac_weekly',
    text: 'A weekly report file is written under docs/business-reports/ in every trading week.',
  },
  {
    id: 'ac_promotion',
    text: 'No order opens risk unless a promoted strategy is on record in the strategy registry.',
  },
  {
    id: 'ac_limits',
    text: 'The book never exceeds the gross exposure limit recorded in business-config.js.',
  },
  {
    id: 'ac_data',
    text: 'Every market family in scope is covered by a daily data integrity report.',
  },
  {
    id: 'ac_no_live',
    text: 'No live trading credential and no real-money order exists anywhere in the office.',
  },
];

/**
 * Hard risk limits. Enforced by risk-engine.js before any order.
 *
 * These are percentages of net asset value, so they hold whatever the
 * capital grows to. `maxPositionPct` is per instrument; `maxGrossExposurePct`
 * is the whole book; `maxLeverage` counts notional against NAV.
 */
const RISK = {
  maxPositionPct: 0.2,          // one instrument may not exceed 20% of NAV
  maxGrossExposurePct: 1.0,     // total notional may not exceed 100% of NAV
  maxLeverage: 2.0,             // notional / NAV ceiling
  maxDrawdownPct: 0.25,         // peak-to-trough NAV loss that stops new risk
  maxDailyLossPct: 0.05,        // a day may not lose more than 5% of NAV
  maxOpenPositions: 6,
  maxDailyTrades: 20,
  minNotionalIdr: 5_000,        // below this, rounding dominates the trade
  maxOrderNotionalPct: 0.2,     // one order may not exceed 20% of NAV
  killSwitchFile: 'risk-kill-switch',
};

/**
 * What a trade costs. Charged on notional, in basis points, and always
 * applied to both sides, so a round trip pays twice what a one-way does.
 */
const COSTS = {
  commissionBps: 10,
  spreadBps: 5,
  slippageBps: 5,
  fxCostBps: 10,                // charged once per currency conversion
  oneWayBps: 20,                // commission + spread + slippage, one way
};

/** How often the office reports and books work. */
const CADENCE = {
  timezone: 'Asia/Jakarta',
  digestHour: 7,                // the owner's daily digest
  weeklyWeekday: 1,             // Monday
  weeklyHour: 9,                // the weekly report
  intakeHour: 6,                // when standing work is booked for the day
  businessDays: [1, 2, 3, 4, 5],// Monday..Friday
};

/** The trading lifecycle. A project's phase list orders its own work. */
const PHASES = {
  trading: ['Research', 'Thesis', 'Validation', 'Risk Approval', 'Execution', 'Promotion', 'Monitoring', 'Review'],
  engineering: ['Planning', 'Analysis', 'Design', 'Development', 'Review', 'Deployment', 'Operations'],
};

/** Approval gates. A task cannot enter these phases until the gate is approved. */
const GATES = {
  Execution: {
    id: 'risk_approval',
    label: 'Risk approval',
    approverRoles: ['risk_manager'],
  },
  Promotion: {
    id: 'compliance_signoff',
    label: 'Compliance sign-off',
    approverRoles: ['broker_dealer_compliance'],
  },
  Development: {
    id: 'design_approval',
    label: 'Design approval',
    approverRoles: ['ui_ux_designer', 'product_owner_product_manager'],
  },
  Deployment: {
    id: 'security_signoff',
    label: 'Security sign-off',
    approverRoles: ['network_and_security', 'security_operations_soc'],
  },
};

module.exports = {
  capital: { amount: CAPITAL_IDR, currency: 'IDR' },
  mandate: MANDATE,
  acceptance: ACCEPTANCE,
  markets: MARKETS,
  risk: RISK,
  costs: COSTS,
  cadence: CADENCE,
  phases: PHASES,
  gates: GATES,
};
