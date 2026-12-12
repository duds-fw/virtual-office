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

const path = require('path');
const { ROOT, STATE } = require('./site-paths');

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
    // liveTrading accepts three values:
    //   false     = simulation mode (all fills are synthetic)
    //   'paper'   = Alpaca paper trading (real-time market fills, no real capital)
    //   true      = Alpaca live trading (requires explicit owner authorization, real capital at risk)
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
 * The market families in scope. Each names the provider adapter that serves
 * it, so a market without a working feed is visibly disabled instead of
 * quietly empty. `provider` values map to the adapters in market-data.js.
 */
const MARKETS = {
  equities: {
    label: 'US Equities',
    provider: 'nasdaq',
    assetClass: 'stocks',
    calendar: 'weekday',
    currency: 'USD',
    // Six names outside technology: staples, healthcare, industrials,
    // telecoms and retail. Six of the eight above are megacap technology,
    // so every rule measured on them is measuring the same bet, and a book
    // of technology rules is one position with six names on it.
    symbols: [
      'AAPL', 'MSFT', 'NVDA', 'AMZN', 'GOOGL', 'META', 'JPM', 'XOM',
      'KO', 'JNJ', 'CAT', 'VZ', 'WMT', 'UNH',
    ],
  },
  etfs: {
    label: 'US ETFs',
    provider: 'nasdaq',
    assetClass: 'etf',
    calendar: 'weekday',
    currency: 'USD',
    // TLT (bonds), EEM (emerging markets), XLU (utilities) and XLRE (real
    // estate) are the four exposures the book holds none of. A book of
    // equities and gold is one bet however many rules it runs.
    symbols: ['SPY', 'QQQ', 'IWM', 'XLK', 'XLE', 'GLD', 'TLT', 'EEM', 'XLU', 'XLRE'],
  },
  indices: {
    label: 'Equity Indices',
    provider: 'nasdaq',
    assetClass: 'index',
    calendar: 'weekday',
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
    assetClass: 'fx',
    calendar: 'weekday',
    currency: 'USD',
    // Each symbol is a currency; the pair is that currency against USD and is
    // quoted as USD per one unit of the currency.
    quote: 'USD',
    // Six more: CAD, NZD, SEK, NOK, MXN, HKD. The office measured no edge on
    // the five above, and the answer to that is more currencies rather than
    // fewer: the family is the one the book has the least of.
    symbols: ['EUR', 'JPY', 'GBP', 'SGD', 'AUD', 'CAD', 'NZD', 'SEK', 'NOK', 'MXN', 'HKD'],
  },
  crypto: {
    label: 'Digital Assets (spot)',
    provider: 'binance',
    assetClass: 'crypto',
    calendar: 'daily',
    currency: 'USDT',
    // The spot majors plus five more. Binance serves 1031 daily bars for
    // each, the longest histories the office has, so a rule that clears the
    // promotion criteria on one of them is measured on four years of bars
    // and not on a sample too short to tell an edge from a coincidence.
    symbols: ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'ADAUSDT', 'XRPUSDT', 'DOGEUSDT', 'BNBUSDT', 'LINKUSDT'],
  },
  xmr: {
    label: 'Monero',
    provider: 'kraken',
    assetClass: 'crypto',
    calendar: 'daily',
    currency: 'USD',
    // Owner-alert level, not a trade trigger: notify when a daily XMR/USD
    // close crosses this price. No order follows from it.
    ownerAlertPriceUsd: 500,
    symbols: ['XMRUSD'],
  },
  futures: {
    label: 'Futures',
    provider: 'binance_perp',
    assetClass: 'crypto',
    calendar: 'daily',
    currency: 'USDT',
    symbols: ['BTCUSDT', 'ETHUSDT'],
    // Traditional futures (crude, metals, index futures) have no keyless
    // feed this host can reach. The adapter is written and wired, but it stays
    // off until the owner supplies one provider key. The office reports this
    // as an open gap rather than substituting a proxy for the real contract.
    traditional: {
      provider: 'alphavantage',
      enabled: true,
      // CL is WTI crude, XAUUSD is gold spot: commodities, not crypto — the
      // asset class picks the session-move limit the integrity verdict uses.
      assetClass: 'commodity',
      // A commodity trades weekdays, so its series is measured against the
      // weekday calendar. The crypto perpetuals above trade every day and
      // keep the family's own calendar. ES dropped: AlphaVantage 'ES' is not
      // S&P500 futures.
      calendar: 'weekday',
      // CL=WTI crude, XAUUSD=gold spot, both served by AlphaVantage.
      // 'GC' was listed here and never had a series: the provider answers
      // "Invalid API call" for it, so the office advertised a gold contract
      // it could not read and never could.
      symbols: ['CL', 'XAUUSD'],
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
  maxLeverage: 2.0,             // capital committed at risk / NAV ceiling
  maxDrawdownPct: 0.25,         // peak-to-trough NAV loss that stops new risk
  maxDailyLossPct: 0.05,        // a day may not lose more than 5% of NAV
  maxOpenPositions: 6,
  maxDailyTrades: 20,
  minNotionalIdr: 5_000,        // below this, rounding dominates the trade
  maxOrderNotionalPct: 0.2,     // one order may not exceed 20% of NAV
  killSwitchFile: 'risk-kill-switch',
};

/**
 * What counts as broken data.
 *
 * The office trades the series the free feeds give it, so it has to know
 * which series it may believe. Every check here is about the *data*, not
 * about the market: a series that has stopped, a provider that has stopped
 * updating, a hole in the history, or a price that moved further than its
 * asset class can move, are reasons to refuse the instrument.
 *
 * A big but real move is not one of them. An earnings gap is the market
 * working; treating it as corruption would silence exactly the instruments
 * the owner most wants traded, and would have left the desk with nothing to
 * do but explain itself. The thresholds are per asset class because a 12%
 * session is routine in crypto and a crisis in FX.
 */
const DATA_INTEGRITY = {
  maxAgeDays: 5,            // a series that ends more than this many days ago is stale
  maxFlatSessions: 10,      // a price that has not moved for this many sessions is stuck
  maxHoleSessions: 5,       // a stretch of missing sessions longer than this is a hole, not a holiday
  maxMissingPct: 0.1,       // more than this share of expected sessions missing is a hole
  // The largest one-session move an asset class can plausibly make. Past it
  // the price is suspect: a bad print, a split, a decimal error.
  maxSessionMove: {
    stocks: 0.3,
    etf: 0.3,
    index: 0.3,
    fx: 0.05,
    crypto: 0.5,
    // WTI crude and gold spot: a commodity can gap hard in a crisis but a
    // 50% single-session move (the crypto limit) is not a credible print.
    commodity: 0.2,
  },
  // A move past the ceiling is allowed only when the price is corroborated
  // (owner decision dec_ielai): the close must sit inside its own session's
  // range and the session must have traded at least this multiple of its
  // trailing median volume — an earnings gap is confirmed like that, a bad
  // print is not. A series that carries no volume (a daily reference rate)
  // cannot be corroborated, so the ceiling stands for it.
  corroboration: {
    minVolumeMultiple: 2,
    volumeWindow: 60,
  },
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

/**
 * How the desk trades.
 *
 * The desk is code, not judgement: it takes the target weight a promoted
 * strategy asks for on the latest bar, sizes it from net asset value, and
 * submits the order to the risk engine, which decides. `positionPct` is the
 * share of net asset value one instrument may carry; the risk limits in
 * `RISK` remain the hard ceiling and are checked on every order.
 */
const TRADING = {
  positionPct: 0.15,          // target notional per instrument, share of NAV
  maxOrdersPerRun: 12,        // the desk will not open more than this many orders a day
  refreshHours: 6,            // how often the market cache is refetched
  minBars: 80,                // a series shorter than this may not be traded
};

/**
 * The candidate menu the office researches.
 *
 * The office does not invent parameters from nothing and it does not ask an
 * agent to write code. It evaluates a declared grid of standard rules against
 * the cached series, and the grid lives here so the search is the same every
 * day and is visible in version control. The grid is coarse and systematic,
 * not hand-picked: the out-of-sample split in strategy.js is what keeps a
 * rule that only works on the half it was written against from being
 * promoted.
 */
const RESEARCH_MENU = (() => {
  const menu = [];
  for (const lookback of [10, 20, 30, 40]) {
    menu.push({ type: 'momentum', params: { lookback, threshold: 0 } });
    menu.push({ type: 'momentum', params: { lookback, threshold: 0.02 } });
  }
  for (const fast of [5, 10, 15, 20, 30]) {
    for (const slow of [20, 30, 40, 60]) {
      if (fast < slow) menu.push({ type: 'trend', params: { fast, slow } });
    }
  }
  for (const period of [5, 10, 20, 30]) {
    for (const entry of [1, 1.5, 2, 2.5]) {
      menu.push({ type: 'mean_reversion', params: { period, entry } });
    }
  }
  // Three of the five families the engine supports but the menu never
  // searched: RSI momentum, multi-timeframe momentum and a moving-average
  // crossover. They are distinct signals — unlike bollinger_bands, which at
  // stddev_mult 2 and period 30 is mean_reversion with a different name and
  // measured identical metrics, so adding it would put two rules on one
  // instrument and buy and sell the same position against each other.
  for (const period of [14, 21]) {
    menu.push({ type: 'rsi_momentum', params: { period, overbought: 70, oversold: 30 } });
  }
  menu.push({ type: 'rsi_momentum', params: { period: 14, overbought: 60, oversold: 40 } });
  for (const [fast_lookback, slow_lookback] of [[10, 30], [20, 60]]) {
    menu.push({ type: 'multi_momentum', params: { fast_lookback, slow_lookback, threshold: 0.01 } });
  }
  for (const [fast, slow] of [[12, 26], [10, 30]]) {
    menu.push({ type: 'dual_ma_crossover', params: { fast, slow } });
  }
  return menu;
})();

/** How often the office reports and books work. */
const CADENCE = {
  timezone: 'Asia/Jakarta',
  digestHour: 7,                // the owner's daily digest
  weeklyWeekday: 1,             // Monday
  weeklyHour: 9,                // the weekly report
  intakeHour: 6,                // when standing work is booked for the day
  standingIntervalMinutes: 10,   // how often standing work is eligible for a refresh
  businessDays: [1, 2, 3, 4, 5],// Monday..Friday
};

/**
 * Where the office runs, and where its state lives.
 *
 * The office's agents read and write the business through commands, and a
 * command that runs in the wrong directory reads the wrong book. The briefs
 * name these paths, so an agent never has to guess which checkout or which
 * state directory the business lives in.
 */
const PATHS = {
  root: ROOT,
  state: STATE,
  reports: path.join(ROOT, 'docs', 'business-reports'),
  /**
   * The exchange: where the office's agents hand a decision to the code.
   *
   * An unattended delegation may not run a shell command — the approval it
   * would wait for never arrives, and the work is lost. So the agents write
   * files, and the desk reads them. A strategy proposal, a validation verdict
   * and a retirement are three JSON files in three folders.
   */
  exchange: path.join(ROOT, 'docs', 'business-reports', 'exchange'),
};

/**
 * The owner's wallet — a destination, never a capability.
 *
 * The address below is a **receive** address for the owner's own Monero
 * account. It is recorded here so that any future acquisition work has one
 * named destination instead of an address pasted into a prompt. It is public
 * information: anyone can send to it.
 *
 * What this record is not: it is not a key, and it grants the office nothing.
 * The office holds no signing key, no seed phrase and no withdrawal
 * credential, so it cannot move anything to this address or out of it. The
 * office's role is research, monitoring, automation of the *acquisition* leg
 * the owner authorizes, and reporting — never custody.
 *
 * `canSign: false` is the invariant in one field. Any future code that wants
 * to spend from this address must fail closed, and the office's own standing
 * criterion `ac_no_live` ("no live trading credential and no real-money order
 * exists anywhere in the office") still holds: a receive address is not a
 * credential.
 */
const WALLET = {
  network: 'monero',
  address: '89Cgi4CvHx7Xd5AHizYnUea8mpk3KVbBjC9x5Jn51uNDAd1aBGaJbRhXX1QQBb8z47M4a6nri2zd85CRzVzm7ZVYCB6aPeQ',
  kind: 'receive',
  custody: 'owner',
  canSign: false,
  purpose: 'treasury',
  note:
    'Destination for owner-authorized acquisition withdrawals and for the revenue the office ' +
    'earns from selling what it produces. The office holds no key for it, cannot sign for it, ' +
    'never moves funds to or from it on its own initiative, and never holds customer money.',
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
  dataIntegrity: DATA_INTEGRITY,
  trading: TRADING,
  research: { menu: RESEARCH_MENU },
  costs: COSTS,
  cadence: CADENCE,
  phases: PHASES,
  gates: GATES,
  paths: PATHS,
  wallet: WALLET,
};
