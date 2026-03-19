# 🧠 LeetQuiz

> Keep your programming skills sharp while your AI agent works.

LeetQuiz shows you a quick programming quiz every time Claude finishes a task. No context switching — the quiz appears right in your terminal or VS Code sidebar while you're reviewing the agent's output.

---

## How it works

| Platform | Trigger | Display |
|----------|---------|---------|
| **Claude Code** | `Stop` hook (agent finishes responding) | Terminal quiz with 6-second countdown |
| **Cursor / VS Code** | On startup + `Cmd+Shift+Q` | Sidebar panel with interactive buttons |

---

## Setup

### Claude Code Hook

The quiz fires every **10 minutes** of active Claude use (throttled per session).

**Option A — Project-level hook** (already configured in `.claude/settings.json`):
```jsonc
// .claude/settings.json
{
  "hooks": {
    "Stop": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "node \"$CLAUDE_PROJECT_DIR/cli/quiz.js\"",
            "timeout": 30
          }
        ]
      }
    ]
  }
}
```

**Option B — Global hook** (fires in every project):

Add the following to `~/.claude/settings.json`:
```jsonc
{
  "hooks": {
    "Stop": [
      {
        "matcher": "",
        "hooks": [
          {
            "type": "command",
            "command": "node /path/to/LeetQuiz/cli/quiz.js",
            "timeout": 30
          }
        ]
      }
    ]
  }
}
```

No dependencies — the CLI script uses only Node.js built-ins.

**Adjust the interval** by editing `QUIZ_INTERVAL_MINUTES` at the top of `cli/quiz.js`.

---

### Cursor / VS Code Extension

**Development / local install:**

```bash
cd vscode-extension
npm install
npm run compile

# Install via VS Code CLI:
code --install-extension .   # or "cursor --install-extension ."

# Or package into a .vsix first:
npx vsce package
code --install-extension leetquiz-1.0.0.vsix
```

**Usage:**
- The quiz sidebar opens automatically in the Activity Bar (brain icon `🧠`).
- Click an answer button to check yourself.
- Press `Cmd+Shift+Q` (Mac) / `Ctrl+Shift+Q` (Windows/Linux) for a new question.
- Click the score badge to reset your session score.

---

## Question categories

| Category | Topics |
|----------|--------|
| **Complexity** | Big O notation, time/space analysis |
| **Data Structures** | Arrays, trees, graphs, heaps, hash maps, tries |
| **Algorithms** | Sorting, searching, DP, graph traversal, two pointers |
| **Python** | Builtins, list comprehensions, heapq, collections |
| **JavaScript** | Closures, promises, event loop, array methods |
| **System Design** | CAP theorem, caching, scaling, CDNs |
| **General CS** | Deadlocks, memoization, tail-call optimization |

---

## Project structure

```
LeetQuiz/
├── cli/
│   ├── quiz.js          # Hook script — runs in terminal
│   ├── questions.js     # Shared question database (Node.js)
│   └── package.json
├── vscode-extension/
│   ├── src/
│   │   ├── extension.ts # VS Code extension entry point
│   │   └── questions.ts # Question database (TypeScript)
│   ├── media/
│   │   └── icon.svg
│   ├── package.json
│   └── tsconfig.json
├── .claude/
│   └── settings.json    # Claude Code hook configuration
└── README.md
```

---

## Adding questions

Edit `cli/questions.js` (and mirror in `vscode-extension/src/questions.ts`):

```js
{
  category: 'Algorithms',
  question: 'What is the time complexity of merge sort?',
  options: ['O(n)', 'O(n²)', 'O(n log n)', 'O(log n)'],
  answer: 2,           // 0-indexed
  explanation: 'Merge sort divides in O(log n) levels, each doing O(n) work.',
},
```

---

## License

MIT
