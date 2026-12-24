import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';

// Asks questions on the terminal. The answers are secrets, so nothing typed or pasted is shown.
export function openPrompt() {
  const silent = new Writable({ write: (chunk, encoding, done) => done() });
  const terminal = createInterface({ input: process.stdin, output: silent, terminal: Boolean(process.stdin.isTTY) });
  const lines = terminal[Symbol.asyncIterator]();
  terminal.on('SIGINT', () => process.exit(130));
  return {
    async ask(question) {
      process.stdout.write(question);
      const { value, done } = await lines.next();
      process.stdout.write('\n');
      if (done) process.exit(1);
      return value.trim();
    },
    close: () => terminal.close(),
  };
}
