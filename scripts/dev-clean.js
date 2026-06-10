#!/usr/bin/env node

const { execSync, spawn } = require('node:child_process');

const ports = [4000, 5173];

function findListeningPids(port) {
  try {
    const output = execSync(`lsof -tiTCP:${port} -sTCP:LISTEN`, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim();

    if (!output) {
      return [];
    }

    return [...new Set(output.split('\n').map((value) => Number(value.trim())).filter(Boolean))];
  } catch (error) {
    if (error.status === 1) {
      return [];
    }

    throw error;
  }
}

function killPid(pid, signal = 'SIGTERM') {
  try {
    process.kill(pid, signal);
    return true;
  } catch (error) {
    if (error.code === 'ESRCH') {
      return false;
    }

    throw error;
  }
}

async function waitForPortRelease(port, timeoutMs = 3000) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    const pids = findListeningPids(port);
    if (pids.length === 0) {
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 150));
  }
}

async function main() {
  for (const port of ports) {
    const pids = findListeningPids(port);

    if (pids.length === 0) {
      console.log(`[dev:clean] Port ${port} is free.`);
      continue;
    }

    console.log(
      `[dev:clean] Killing processes on port ${port}: ${pids.join(', ')}`,
    );

    for (const pid of pids) {
      killPid(pid, 'SIGTERM');
    }

    await waitForPortRelease(port);

    const remainingPids = findListeningPids(port);
    if (remainingPids.length > 0) {
      console.log(
        `[dev:clean] Force killing remaining processes on port ${port}: ${remainingPids.join(', ')}`,
      );

      for (const pid of remainingPids) {
        killPid(pid, 'SIGKILL');
      }
    }
  }

  console.log('[dev:clean] Starting fresh dev servers...');

  const child = spawn('npm', ['run', 'dev'], {
    stdio: 'inherit',
    shell: true,
  });

  child.on('exit', (code, signal) => {
    if (signal) {
      process.exit(1);
      return;
    }

    process.exit(code ?? 0);
  });
}

main().catch((error) => {
  console.error('[dev:clean] Failed:', error.message);
  process.exit(1);
});
