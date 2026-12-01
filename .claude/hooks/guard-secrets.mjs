// PreToolUse: block edits to .env files and commits that stage live keys or passwords.
import { execSync } from 'node:child_process';
const { tool_name: tool, tool_input: input = {} } = JSON.parse(await new Response(process.stdin).text());
const block = (why) => { process.stderr.write(why); process.exit(2); };

if (tool !== 'Bash') {
  const file = input.file_path ?? input.notebook_path ?? '';
  if (/(^|\/)\.env(\.[\w-]+)?$/.test(file) && !/\.example$/.test(file)) block(`Blocked: ${file} holds secrets. Ask the user to edit it.`);
} else if (/\bgit\s+commit\b/.test(input.command ?? '')) {
  const diff = execSync('git diff --cached -U0', { encoding: 'utf8', maxBuffer: 50e6 });
  if (/^\+.*(rzp_live_\w+|SMTP_PASS(WORD)?\s*=\s*\S|GOOGLE_CLIENT_SECRET\s*=\s*\S)/m.test(diff)) block('Blocked: the staged changes contain a live key or password.');
}
