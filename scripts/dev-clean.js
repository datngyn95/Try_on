#!/usr/bin/env node

const { execSync, spawn } = require('node:child_process');

const ports = [4000, 5173];
const isWindows = process.platform === 'win32';

function findListeningPids(port) {
  try {
    if (isWindows) {
      const output = execSync(
        `netstat -ano | findstr ":${port} " | findstr "LISTENING"`,
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
      ).trim();

      if (!output) return [];

      return [...new Set(
        output.split('\n')
          .map((line) => {
            const parts = line.trim().split(/\s+/);
            return Number(parts[parts.length - 1]);
          })
          .filter(Boolean)
      )];
    } else {
      const output = execSync(`lsof -tiTCP:${port} -sTCP:LISTEN`, {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      }).trim();

      if (!output) return [];

      return [...new Set(output.split('\n').map((v) => Number(v.trim())).filter(Boolean))];
    }
  } catch {
    return [];
  }
}

function killPid(pid) {
  try {
    if (isWindows) {
      execSync(`taskkill /F /PID ${pid}`, { stdio: 'ignore' });
    } else {
      process.kill(pid, 'SIGTERM');
    }
    return true;
  } catch {
    return false;
  }
}

async function waitForPortRelease(port, timeoutMs = 3000) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    if (findListeningPids(port).length === 0) return;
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

    console.log(`[dev:clean] Killing processes on port ${port}: ${pids.join(', ')}`);

    for (const pid of pids) {
      killPid(pid);
    }

    await waitForPortRelease(port);

    const remainingPids = findListeningPids(port);
    if (remainingPids.length > 0) {
      console.log(`[dev:clean] Force killing remaining on port ${port}: ${remainingPids.join(', ')}`);
      for (const pid of remainingPids) {
        killPid(pid);
      }
    }
  }

  console.log('[dev:clean] Starting fresh dev servers...');

  const child = spawn('npm', ['run', 'dev'], {
    stdio: 'inherit',
    shell: true,
  });

  child.on('exit', (code, signal) => {
    process.exit(signal ? 1 : (code ?? 0));
  });
}

main().catch((error) => {
  console.error('[dev:clean] Failed:', error.message);
  process.exit(1);
});
