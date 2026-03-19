import * as vscode from 'vscode';
import { questions, Question } from './questions';

// ─── State ────────────────────────────────────────────────────────────────────
let currentQuestion: Question | null = null;
let recentIndices: number[] = [];
let sessionCorrect = 0;
let sessionTotal = 0;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function pickQuestion(): Question {
  const recent = new Set(recentIndices);
  const pool = questions
    .map((q, i) => ({ q, i }))
    .filter(({ i }) => !recent.has(i));

  const candidates = pool.length > 0 ? pool : questions.map((q, i) => ({ q, i }));
  const { q, i } = candidates[Math.floor(Math.random() * candidates.length)];

  recentIndices = [...recentIndices, i].slice(-10);
  return q;
}

// ─── WebviewViewProvider ──────────────────────────────────────────────────────
class QuizViewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'leetquiz.quizView';
  private _view?: vscode.WebviewView;

  constructor(private readonly _extensionUri: vscode.Uri) {}

  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    _context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken,
  ) {
    this._view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this._extensionUri],
    };

    currentQuestion = pickQuestion();
    webviewView.webview.html = this._getHtml(webviewView.webview);

    webviewView.webview.onDidReceiveMessage(msg => {
      switch (msg.type) {
        case 'answer': {
          const correct = msg.index === currentQuestion?.answer;
          sessionTotal++;
          if (correct) sessionCorrect++;
          webviewView.webview.postMessage({
            type: 'result',
            correct,
            correctIndex: currentQuestion?.answer,
            explanation: currentQuestion?.explanation ?? '',
            score: { correct: sessionCorrect, total: sessionTotal },
          });
          break;
        }
        case 'next': {
          currentQuestion = pickQuestion();
          webviewView.webview.postMessage({
            type: 'question',
            question: currentQuestion,
            score: { correct: sessionCorrect, total: sessionTotal },
          });
          break;
        }
        case 'resetScore': {
          sessionCorrect = 0;
          sessionTotal = 0;
          webviewView.webview.postMessage({
            type: 'scoreReset',
            score: { correct: 0, total: 0 },
          });
          break;
        }
      }
    });
  }

  public nextQuestion() {
    if (!this._view) return;
    currentQuestion = pickQuestion();
    this._view.webview.postMessage({
      type: 'question',
      question: currentQuestion,
      score: { correct: sessionCorrect, total: sessionTotal },
    });
  }

  public resetScore() {
    sessionCorrect = 0;
    sessionTotal = 0;
    this._view?.webview.postMessage({
      type: 'scoreReset',
      score: { correct: 0, total: 0 },
    });
  }

  private _getHtml(webview: vscode.Webview): string {
    const q = currentQuestion!;
    const labels = ['A', 'B', 'C', 'D'];

    const optionsHtml = q.options
      .map(
        (opt, i) => `
        <button class="option" data-index="${i}">
          <span class="label">${labels[i]}</span>
          <span class="text">${escapeHtml(opt)}</span>
        </button>`,
      )
      .join('\n');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline';">
  <title>LeetQuiz</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: var(--vscode-font-family);
      font-size: var(--vscode-font-size);
      color: var(--vscode-foreground);
      background: var(--vscode-sideBar-background);
      padding: 12px;
      line-height: 1.5;
    }

    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }

    .logo {
      font-weight: 700;
      font-size: 13px;
      color: var(--vscode-textLink-foreground);
    }

    .score {
      font-size: 11px;
      color: var(--vscode-descriptionForeground);
      background: var(--vscode-badge-background);
      color: var(--vscode-badge-foreground);
      padding: 2px 8px;
      border-radius: 10px;
      cursor: pointer;
    }

    .category {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--vscode-descriptionForeground);
      margin-bottom: 8px;
    }

    .question {
      font-size: 13px;
      font-weight: 600;
      color: var(--vscode-editor-foreground);
      margin-bottom: 14px;
      line-height: 1.6;
    }

    .options {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 14px;
    }

    .option {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      background: var(--vscode-input-background);
      border: 1px solid var(--vscode-input-border, transparent);
      color: var(--vscode-input-foreground);
      padding: 8px 10px;
      border-radius: 6px;
      cursor: pointer;
      text-align: left;
      font-size: 12px;
      line-height: 1.4;
      width: 100%;
      transition: background 0.1s, border-color 0.1s;
    }

    .option:hover:not(:disabled) {
      background: var(--vscode-list-hoverBackground);
      border-color: var(--vscode-focusBorder);
    }

    .option .label {
      flex-shrink: 0;
      font-weight: 700;
      color: var(--vscode-textLink-foreground);
      min-width: 16px;
    }

    .option.correct {
      background: rgba(78, 201, 176, 0.15);
      border-color: #4ec9b0;
    }

    .option.wrong {
      background: rgba(244, 71, 71, 0.12);
      border-color: #f44747;
    }

    .option.reveal-correct {
      background: rgba(78, 201, 176, 0.1);
      border-color: #4ec9b0;
    }

    .option:disabled {
      cursor: default;
      opacity: 0.85;
    }

    .result {
      display: none;
      padding: 10px 12px;
      border-radius: 6px;
      font-size: 12px;
      margin-bottom: 12px;
      line-height: 1.5;
    }

    .result.show { display: block; }

    .result.correct-result {
      background: rgba(78, 201, 176, 0.12);
      border-left: 3px solid #4ec9b0;
    }

    .result.wrong-result {
      background: rgba(244, 71, 71, 0.1);
      border-left: 3px solid #f44747;
    }

    .result-title {
      font-weight: 700;
      margin-bottom: 4px;
    }

    .explanation {
      color: var(--vscode-descriptionForeground);
    }

    .actions {
      display: flex;
      gap: 6px;
    }

    .btn {
      flex: 1;
      padding: 7px 12px;
      border-radius: 5px;
      border: none;
      cursor: pointer;
      font-size: 12px;
      font-weight: 600;
      transition: opacity 0.1s;
    }

    .btn:hover { opacity: 0.85; }

    .btn-primary {
      background: var(--vscode-button-background);
      color: var(--vscode-button-foreground);
    }

    .btn-secondary {
      background: var(--vscode-button-secondaryBackground);
      color: var(--vscode-button-secondaryForeground);
    }

    .divider {
      height: 1px;
      background: var(--vscode-widget-border, rgba(128,128,128,0.2));
      margin: 12px 0;
    }
  </style>
</head>
<body>
  <div class="header">
    <span class="logo">🧠 LeetQuiz</span>
    <span class="score" id="score" title="Click to reset score">0 / 0</span>
  </div>

  <div class="category" id="category">${escapeHtml(q.category)}</div>
  <div class="question" id="question">${escapeHtml(q.question)}</div>

  <div class="options" id="options">
    ${optionsHtml}
  </div>

  <div class="result" id="result">
    <div class="result-title" id="result-title"></div>
    <div class="explanation" id="explanation"></div>
  </div>

  <div class="actions">
    <button class="btn btn-primary" id="btn-next">Next →</button>
    <button class="btn btn-secondary" id="btn-reveal" style="display:none">Reveal</button>
  </div>

  <script>
    const vscode = acquireVsCodeApi();
    const labels = ['A', 'B', 'C', 'D'];
    let answered = false;

    const scoreEl = document.getElementById('score');
    const categoryEl = document.getElementById('category');
    const questionEl = document.getElementById('question');
    const optionsEl = document.getElementById('options');
    const resultEl = document.getElementById('result');
    const resultTitleEl = document.getElementById('result-title');
    const explanationEl = document.getElementById('explanation');
    const btnNext = document.getElementById('btn-next');
    const btnReveal = document.getElementById('btn-reveal');

    function updateScore(s) {
      scoreEl.textContent = s.correct + ' / ' + s.total;
    }

    function renderOptions(options) {
      optionsEl.innerHTML = options.map((opt, i) =>
        '<button class="option" data-index="' + i + '">' +
        '<span class="label">' + labels[i] + '</span>' +
        '<span class="text">' + escapeHtml(opt) + '</span>' +
        '</button>'
      ).join('');
      attachOptionListeners();
    }

    function escapeHtml(str) {
      return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    }

    function attachOptionListeners() {
      document.querySelectorAll('.option').forEach(btn => {
        btn.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const index = parseInt(btn.getAttribute('data-index'));
          vscode.postMessage({ type: 'answer', index });
        });
      });
    }

    attachOptionListeners();

    btnNext.addEventListener('click', () => {
      answered = false;
      resultEl.classList.remove('show', 'correct-result', 'wrong-result');
      btnReveal.style.display = 'none';
      vscode.postMessage({ type: 'next' });
    });

    btnReveal.addEventListener('click', () => {
      if (answered) return;
      answered = true;
      vscode.postMessage({ type: 'answer', index: -1 }); // -1 = reveal without answering
    });

    scoreEl.addEventListener('click', () => {
      vscode.postMessage({ type: 'resetScore' });
    });

    window.addEventListener('message', event => {
      const msg = event.data;

      if (msg.type === 'question') {
        const q = msg.question;
        answered = false;
        categoryEl.textContent = q.category;
        questionEl.textContent = q.question;
        renderOptions(q.options);
        resultEl.classList.remove('show', 'correct-result', 'wrong-result');
        btnReveal.style.display = 'none';
        updateScore(msg.score);
      }

      if (msg.type === 'result') {
        const btns = document.querySelectorAll('.option');
        btns.forEach((btn, i) => {
          btn.disabled = true;
          if (i === msg.correctIndex) btn.classList.add(msg.correct ? 'correct' : 'reveal-correct');
        });

        // mark the user's wrong choice
        if (!msg.correct) {
          const userBtn = document.querySelector('.option[data-index="' + (answered ? '' : '') + '"]');
          // We need to track user choice — send it from click handler
        }

        resultEl.classList.add('show', msg.correct ? 'correct-result' : 'wrong-result');
        resultTitleEl.textContent = msg.correct ? '✓ Correct!' : '✗ Not quite';
        explanationEl.textContent = msg.explanation;
        updateScore(msg.score);
        btnReveal.style.display = 'none';
      }

      if (msg.type === 'scoreReset') {
        updateScore(msg.score);
      }
    });
  </script>
</body>
</html>`;
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ─── Activate ─────────────────────────────────────────────────────────────────
export function activate(context: vscode.ExtensionContext) {
  const provider = new QuizViewProvider(context.extensionUri);

  context.subscriptions.push(
    vscode.window.registerWebviewViewProvider(QuizViewProvider.viewType, provider, {
      webviewOptions: { retainContextWhenHidden: true },
    }),
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('leetquiz.nextQuestion', () => {
      provider.nextQuestion();
    }),
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('leetquiz.openPanel', () => {
      vscode.commands.executeCommand('leetquiz.quizView.focus');
    }),
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('leetquiz.resetScore', () => {
      provider.resetScore();
    }),
  );
}

export function deactivate() {}
