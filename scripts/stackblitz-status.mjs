import { spawn } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import process from 'node:process';

const COLORS = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
};

// Проверки перезапускаются при сохранении любого файла в src/ и tests/ (включая новые файлы) и корневых конфигов.
const WATCH_DIRS = ['src', 'tests'];
const WATCH_FILES = ['README.md', 'package.json', 'tsconfig.json', 'vitest.config.ts'];

let runNumber = 0;
let isRunning = false;
let rerunRequested = false;
let debounceTimer = null;

function colorize(color, text) {
  return `${COLORS[color]}${text}${COLORS.reset}`;
}

function printDivider() {
  console.log(colorize('dim', '------------------------------------------------------------'));
}

function printHeading(text, color) {
  printDivider();
  console.log(colorize(color, text));
  printDivider();
}

// A check that runs longer than this is stopped: an endless loop in the code must not hang the terminal.
const RUN_TIMEOUT_MS = Number(process.env.EDUTEC_RUN_TIMEOUT_MS) || 90_000;

function runCommand(label, command, args) {
  return new Promise(resolve => {
    const child = spawn(command, args, {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        FORCE_COLOR: '1',
      },
    });

    let output = '';
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, RUN_TIMEOUT_MS);

    child.stdout.on('data', chunk => {
      output += chunk.toString();
    });

    child.stderr.on('data', chunk => {
      output += chunk.toString();
    });

    child.on('close', code => {
      clearTimeout(timer);
      const note = timedOut
        ? `\n${label} did not finish in ${RUN_TIMEOUT_MS / 1000} s and was stopped. This usually means an endless loop: a while loop without an exit, a retry without a limit, or a function that calls itself forever.`
        : '';
      resolve({
        code: timedOut ? 1 : code ?? 1,
        label,
        output: (output.trim() + note).trim(),
      });
    });
  });
}

async function executeChecks(reason) {
  if (isRunning) {
    rerunRequested = true;
    return;
  }

  isRunning = true;
  runNumber += 1;

  printHeading(`Checking exercise status (#${runNumber})`, 'cyan');
  console.log(colorize('dim', `Reason: ${reason}`));

  const typecheck = await runCommand('TypeScript', 'node', ['./node_modules/typescript/bin/tsc', '--noEmit', '--pretty', 'true']);
  const tests = await runCommand('Vitest', 'node', ['./node_modules/vitest/vitest.mjs', 'run', '--reporter=default']);

  if (typecheck.code !== 0) {
    printHeading('TYPE ERRORS', 'red');
    console.log(typecheck.output || colorize('red', 'TypeScript failed without output.'));
  } else {
    console.log(colorize('green', 'TypeScript: OK'));
  }

  if (tests.code !== 0) {
    printHeading('TEST FAILURES', 'red');
    console.log(tests.output || colorize('red', 'Vitest failed without output.'));
  } else {
    console.log(colorize('green', 'Vitest: OK'));
  }

  if (typecheck.code === 0 && tests.code === 0) {
    printHeading('ASSIGNMENT STATUS: COMPLETED', 'green');
    console.log(colorize('green', 'All checks passed. The current solution is valid.'));
  } else {
    printHeading('ASSIGNMENT STATUS: NOT COMPLETED', 'red');
    console.log(colorize('yellow', 'Fix the errors above and save files to run checks again.'));
  }

  isRunning = false;

  if (rerunRequested) {
    rerunRequested = false;
    void executeChecks('queued file change');
  }
}

function scheduleChecks(reason) {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }

  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    void executeChecks(reason);
  }, 150);
}

function listFiles(dir) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return [];
  }
  return entries.flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : listFiles(path);
    return [path];
  });
}

function snapshot() {
  const state = new Map();
  for (const path of [...WATCH_DIRS.flatMap(listFiles), ...WATCH_FILES]) {
    try {
      const info = statSync(path);
      state.set(path, `${info.mtimeMs}:${info.size}`);
    } catch {
      // Missing optional file.
    }
  }
  return state;
}

// Опрос раз в 500 мс: работает одинаково для существующих, новых и удалённых файлов.
let known = snapshot();
setInterval(() => {
  const current = snapshot();
  let changed = null;
  for (const [path, stamp] of current) {
    if (known.get(path) !== stamp) changed = path;
  }
  for (const path of known.keys()) {
    if (!current.has(path)) changed = path;
  }
  known = current;
  if (changed) scheduleChecks(`change in ${changed}`);
}, 500);

console.log(colorize('cyan', 'StackBlitz status runner started.'));
console.log(colorize('dim', `Watching ${WATCH_DIRS.map((dir) => `${dir}/`).join(', ')} and project config files`));
void executeChecks('initial run');
