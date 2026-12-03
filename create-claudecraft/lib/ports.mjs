// One stable dev port per project name, so every project keeps the same local URL.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import net from 'node:net';
import { homedir } from 'node:os';
import path from 'node:path';

const FIRST = 4300;
const COUNT = 700; // 4300-4999
const RESERVED = new Set([4321, 4173, 4747]);

export async function claimDevPort(name) {
  if (!process.env.CLAUDECRAFT_PORTS_FILE && process.env.NODE_TEST_CONTEXT) {
    throw new Error('Tests must set CLAUDECRAFT_PORTS_FILE. ~/.config/claudecraft/ports.json was not touched.');
  }
  const file = process.env.CLAUDECRAFT_PORTS_FILE || path.join(homedir(), '.config', 'claudecraft', 'ports.json');
  const claimed = await readClaims(file);
  if (Number.isInteger(claimed[name])) return claimed[name];

  const taken = new Set(Object.values(claimed));
  const start = createHash('sha256').update(name).digest().readUInt32BE(0) % COUNT;
  for (let i = 0; i < COUNT; i++) {
    const port = FIRST + ((start + i) % COUNT);
    if (RESERVED.has(port) || taken.has(port) || (await inUse(port))) continue;
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, `${JSON.stringify({ ...claimed, [name]: port }, null, 2)}\n`);
    return port;
  }
  throw new Error(`No free dev port between ${FIRST} and ${FIRST + COUNT - 1}.`);
}

async function readClaims(file) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return {};
    throw new Error(`Cannot read ${file}: ${error.message}`);
  }
}

async function inUse(port) {
  const hits = await Promise.all(['::1', '127.0.0.1'].map((host) => listening(host, port)));
  return hits.includes(true);
}

const listening = (host, port) =>
  new Promise((resolve) => {
    const socket = net.connect({ host, port });
    const done = (result) => {
      socket.destroy();
      resolve(result);
    };
    socket.setTimeout(1000, () => done(true));
    socket.once('connect', () => done(true));
    socket.once('error', () => done(false));
  });
