#!/usr/bin/env node
// Pre-push check for a project. Reads only; changes nothing and sends nothing anywhere.
//   node check.mjs <project folder>
// LEAK lines must be fixed (exit code 1). NOTE lines are for judgement (exit code 0).
// It catches common mistakes. A clean result does not prove that a project is safe.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? ".");
if (!fs.existsSync(root)) {
  console.error(`No such folder: ${root}`);
  process.exit(2);
}

const git = (...args) => {
  try {
    return execFileSync("git", ["-C", root, ...args], { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return null;
  }
};
const SKIP_DIRS = new Set(["node_modules", ".git", ".next", "dist", "build", "out", ".venv", "venv", "__pycache__", "target", ".dart_tool"]);
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name)) walk(path.join(dir, e.name), out);
    } else if (e.isFile()) out.push(path.relative(root, path.join(dir, e.name)).replaceAll("\\", "/"));
  }
  return out;
}

const split = (s) => (s ?? "").split("\0").filter(Boolean);
const isRepo = git("rev-parse", "--is-inside-work-tree")?.trim() === "true";
const tracked = isRepo ? split(git("ls-files", "-z")) : [];
// In a repo: what is committed or would be added by "git add". Otherwise: every file.
const files = isRepo ? [...new Set([...tracked, ...split(git("ls-files", "-z", "--others", "--exclude-standard"))])] : walk(root);

const leaks = [];
const notes = [];

// ---------- Files that should not be shared ----------
const isExample = (f) => /\.(example|sample|template)$/i.test(f);
const PRIVATE_FILE = /(^|\/)(\.env(\.[\w-]+)*|[^/]+\.(pem|p12|pfx|jks|keystore)|id_(rsa|ed25519)|service-?account[^/]*\.json|key\.properties)$/i;
const DATABASE = /\.(db|sqlite3?|db-wal)$/i;
const isPrivate = (f) => !isExample(f) && (PRIVATE_FILE.test(f) || DATABASE.test(f));

if (isRepo) {
  for (const f of files.filter(isPrivate)) leaks.push(`${f}: ${tracked.includes(f) ? "is tracked by git" : "is not ignored, so git add would include it"}`);
  const everAdded = new Set((git("log", "--all", "--diff-filter=A", "--name-only", "--format=", "-z") ?? "").split(/[\0\n]/).filter(Boolean));
  for (const f of everAdded) if (isPrivate(f) && !files.includes(f)) notes.push(`${f}: removed now, but still in git history. If it held real secrets, replace them.`);
  if (git("check-ignore", "-q", ".env") === null) notes.push(".gitignore does not cover .env");
} else {
  notes.push("Not a git repository, so every file was scanned and ignore rules were not checked.");
}

// ---------- Secrets written in files (values are never printed) ----------
const SECRETS = [
  ["Google API key", /AIza[\w-]{35}/],
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["GitHub token", /\b(gh[pousr]_[A-Za-z0-9]{36,}|github_pat_\w{50,})/],
  ["Secret API key", /\bsk[-_](ant-|proj-|live_)?[A-Za-z0-9_-]{24,}/],
  ["Supabase secret key", /\bsb_secret_[\w-]{20,}/],
  ["npm or Groq key", /\b(npm_[A-Za-z0-9]{36}|gsk_[A-Za-z0-9]{40,})\b/],
  ["Slack token", /\bxox[abprs]-[\w-]{10,}/],
  ["Private key", /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----(\\n|\s)*[A-Za-z0-9+/]{20}/],
  ["Database URL with password", /\b(postgres(ql)?|mysql|mongodb(\+srv)?|redis):\/\/[^\s:@/"'`]+:(?!\/\/)(?!password|postgres|example|changeme|your|<|\$|\{|\*|x{3})[^\s@"'`]{4,}@(?!localhost|127\.0\.0\.1|db[:/]|postgres[:/])/i],
  ["Public variable named like a secret", /\b(NEXT_PUBLIC|VITE|REACT_APP)_\w*(SECRET|PASSWORD|PRIVATE|SERVICE_ROLE)\w*/],
];
const JWT = /\beyJ[\w-]{10,}\.(eyJ[\w-]{10,})\.[\w-]{10,}/g;
const TEXT = /\.(m?[jt]sx?|cjs|json|html?|css|scss|vue|svelte|astro|py|dart|rs|go|java|kt|rb|php|sql|ya?ml|toml|ini|cfg|conf|sh|ps1|bat|md|txt|xml|gradle|properties|prisma|env[\w.-]*|example|gs)$|(^|\/)(\.env[\w.-]*|Dockerfile)$/i;
const LOCKFILE = /(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|Cargo\.lock|pubspec\.lock)$/;
const STYLED = /\.(css|scss|html?|[jt]sx|vue|svelte|astro)$/i;

const gradients = new Map();
for (const f of files) {
  if (!TEXT.test(f) || LOCKFILE.test(f) || isPrivate(f)) continue;
  const full = path.join(root, f);
  let text;
  try {
    if (fs.statSync(full).size > 3e6) continue;
    text = fs.readFileSync(full, "utf8");
  } catch {
    continue; // deleted but still tracked
  }
  text.split("\n").forEach((line, i) => {
    for (const [name, re] of SECRETS) if (re.test(line)) leaks.push(`${f}:${i + 1}: ${name}`);
    for (const m of line.matchAll(JWT)) {
      try {
        // Supabase's "anon" key is meant to be public; the service_role key is not.
        if (JSON.parse(Buffer.from(m[1], "base64url").toString()).role === "service_role") leaks.push(`${f}:${i + 1}: Supabase service_role key`);
      } catch {}
    }
    if (STYLED.test(f) && /(linear|radial|conic)-gradient\(|\bbg-(gradient-to|linear-to|radial|conic)\b/.test(line)) gradients.set(f, (gradients.get(f) ?? 0) + 1);
  });
}

// ---------- Style and setup ----------
if (gradients.size) notes.push(`Gradients in ${gradients.size} file(s); the playbook's rule is solid colours: ${[...gradients].slice(0, 6).map(([f, n]) => `${f} (${n})`).join(", ")}${gradients.size > 6 ? ", ..." : ""}`);
for (const f of files.filter((f) => /(^|\/)package\.json$/.test(f) && !f.includes("node_modules/"))) {
  let pkg;
  try {
    pkg = JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
  } catch {
    continue;
  }
  for (const [name, cmd] of Object.entries(pkg.scripts ?? {}))
    if (/(^|&&|;)\s*[A-Z_][A-Z0-9_]*=\S*\s+\S/.test(cmd)) notes.push(`${f}: script "${name}" sets a variable in a way that fails on Windows.`);
  const latest = Object.entries({ ...pkg.dependencies, ...pkg.devDependencies }).filter(([, v]) => v === "latest" || v === "*").map(([k]) => k);
  const prisma = pkg.devDependencies?.prisma ?? pkg.dependencies?.prisma ?? "";
  if (Number(prisma.match(/\d+/)?.[0]) >= 8 && /prisma (generate|migrate)\b/.test(JSON.stringify(pkg.scripts ?? {}))) notes.push(`${f}: Prisma 8 has no "generate" or "migrate" command, so these scripts will fail.`);
  if (latest.length) notes.push(`${f}: version "latest" used for ${latest.join(", ")}`);
}
const readsEnv = files.some((f) => /\.(m?[jt]sx?|py)$/.test(f) && /process\.env\.|import\.meta\.env\.|os\.(environ|getenv)/.test(fs.existsSync(path.join(root, f)) ? fs.readFileSync(path.join(root, f), "utf8") : ""));
if (readsEnv && !files.some((f) => /(^|\/)\.env[\w.-]*$/.test(f) && isExample(f))) notes.push("Code reads env vars but there is no .env.example");

// ---------- Report ----------
const show = (label, list, max) => {
  for (const l of list.slice(0, max)) console.log(`${label}  ${l}`);
  if (list.length > max) console.log(`${label}  ...and ${list.length - max} more`);
};
console.log(`Checked ${files.length} files in ${root}\n`);
show("LEAK", leaks, 40);
show("NOTE", notes, 25);
console.log(`\n${leaks.length} leak(s), ${notes.length} note(s).${leaks.length ? " Fix the leaks before pushing." : " No known leak pattern found; still review what you share."}`);
process.exit(leaks.length ? 1 : 0);
