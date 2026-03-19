#!/usr/bin/env node
'use strict';

/**
 * LeetQuiz CLI — Claude Code hook script
 *
 * Triggered by the Claude Code "Stop" hook.
 * Shows a programming quiz in the terminal while the user reviews the agent's output.
 * Throttled to at most once every QUIZ_INTERVAL_MINUTES.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { questions } = require('./questions');

// ─── Config ───────────────────────────────────────────────────────────────────
const QUIZ_INTERVAL_MINUTES = 10; // minimum minutes between quizzes
const ANSWER_REVEAL_SECONDS = 6;  // countdown before auto-revealing the answer
const STATE_FILE = path.join(os.homedir(), '.leetquiz-state.json');

// ─── ANSI helpers ─────────────────────────────────────────────────────────────
const c = {
  reset:   '\x1b[0m',
  bold:    '\x1b[1m',
  dim:     '\x1b[2m',
  cyan:    '\x1b[36m',
  yellow:  '\x1b[33m',
  green:   '\x1b[32m',
  magenta: '\x1b[35m',
  blue:    '\x1b[34m',
  white:   '\x1b[37m',
};

const BOX_W = 62; // inner content width (excluding │ borders)

// ─── State helpers ────────────────────────────────────────────────────────────
function loadState() {
  try {
    return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
  } catch {
    return { lastShown: 0, totalShown: 0, recentIndices: [] };
  }
}

function saveState(state) {
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2));
  } catch {
    // non-critical — don't crash the hook
  }
}

function shouldShowQuiz(state) {
  const elapsed = (Date.now() - (state.lastShown || 0)) / 60_000;
  return elapsed >= QUIZ_INTERVAL_MINUTES;
}

// ─── Question selection ───────────────────────────────────────────────────────
function pickQuestion(state) {
  const recent = new Set(state.recentIndices || []);
  const pool = questions
    .map((q, i) => ({ q, i }))
    .filter(({ i }) => !recent.has(i));

  const candidates = pool.length > 0 ? pool : questions.map((q, i) => ({ q, i }));
  const { q, i } = candidates[Math.floor(Math.random() * candidates.length)];

  // Keep a rolling window of the last 10 shown indices
  const newRecent = [...(state.recentIndices || []), i].slice(-10);
  return { question: q, index: i, newRecent };
}

// ─── Rendering helpers ────────────────────────────────────────────────────────
function wrapText(text, width) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    if (line.length + word.length + (line ? 1 : 0) > width) {
      if (line) lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

function stripAnsi(str) {
  // eslint-disable-next-line no-control-regex
  return str.replace(/\x1b\[[0-9;]*m/g, '');
}

function row(content = '', color = '') {
  // Pad content to BOX_W visible characters
  const visible = stripAnsi(content);
  const pad = Math.max(0, BOX_W - visible.length);
  return `${c.cyan}│${c.reset}${color}${content}${' '.repeat(pad)}${c.reset}${c.cyan}│${c.reset}`;
}

function divider(left = '├', right = '┤') {
  return `${c.cyan}${left}${'─'.repeat(BOX_W)}${right}${c.reset}`;
}

function write(line) {
  process.stderr.write(line + '\n');
}

// ─── Main ─────────────────────────────────────────────────────────────────────
async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
  // Read hook JSON from stdin (if any) — we don't need the content but must drain it
  // to avoid broken pipe errors when Claude Code pipes data to us.
  try {
    if (process.stdin.isTTY === undefined || !process.stdin.isTTY) {
      await new Promise(resolve => {
        let buf = '';
        process.stdin.setEncoding('utf8');
        process.stdin.on('data', d => { buf += d; });
        process.stdin.on('end', resolve);
        process.stdin.on('error', resolve);
        setTimeout(resolve, 500); // safety timeout
      });
    }
  } catch { /* ignore */ }

  const state = loadState();

  if (!shouldShowQuiz(state)) {
    process.exit(0);
  }

  const { question: q, index, newRecent } = pickQuestion(state);
  const labels = ['A', 'B', 'C', 'D'];

  // ── Header ──
  write('');
  write(`${c.cyan}┌${'─'.repeat(BOX_W)}┐${c.reset}`);
  write(row(`  ${c.bold}${c.magenta}🧠 LeetQuiz${c.reset}${c.dim}  — keep your skills sharp while Claude works`, ''));
  write(divider());
  write(row(`  ${c.dim}Category: ${c.reset}${c.blue}${q.category}${c.reset}`, ''));
  write(divider());

  // ── Question ──
  write(row('', ''));
  const qLines = wrapText(q.question, BOX_W - 4);
  for (const line of qLines) {
    write(row(`  ${c.yellow}${c.bold}${line}${c.reset}`, ''));
  }
  write(row('', ''));

  // ── Options ──
  for (let i = 0; i < q.options.length; i++) {
    const prefix = `  ${c.white}${labels[i]})${c.reset} `;
    const optLines = wrapText(q.options[i], BOX_W - 6);
    write(row(`${prefix}${optLines[0]}`, ''));
    for (let j = 1; j < optLines.length; j++) {
      write(row(`     ${optLines[j]}`, ''));
    }
  }
  write(row('', ''));

  // ── Countdown ──
  write(divider());
  for (let i = ANSWER_REVEAL_SECONDS; i > 0; i--) {
    const msg = `  ${c.dim}Answer in ${i}s… think about it!${c.reset}`;
    const visible = stripAnsi(msg);
    const pad = Math.max(0, BOX_W - visible.length);
    process.stderr.write(`${c.cyan}│${c.reset}${msg}${' '.repeat(pad)}${c.cyan}│${c.reset}\r`);
    await sleep(1000);
  }
  // clear countdown line
  const clearLine = `${c.cyan}│${c.reset}${'─'.repeat(BOX_W)}${c.cyan}│${c.reset}`;
  process.stderr.write(clearLine + '\n');

  // ── Answer ──
  write(divider());
  write(row(`  ${c.green}${c.bold}✓ Answer: ${labels[q.answer]}) ${q.options[q.answer]}${c.reset}`, ''));
  write(row('', ''));

  if (q.explanation) {
    const expLines = wrapText(`💡 ${q.explanation}`, BOX_W - 4);
    for (const line of expLines) {
      write(row(`  ${c.dim}${line}${c.reset}`, ''));
    }
    write(row('', ''));
  }

  write(`${c.cyan}└${'─'.repeat(BOX_W)}┘${c.reset}`);
  write('');

  // ── Persist state ──
  state.lastShown = Date.now();
  state.totalShown = (state.totalShown || 0) + 1;
  state.recentIndices = newRecent;
  saveState(state);

  process.exit(0);
}

main().catch(() => process.exit(0)); // never block Claude
