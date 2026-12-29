// npx uxrover init: put the walkthrough instructions where the user's AI tools look, and keep screenshots out of git.
import { existsSync, mkdirSync, readFileSync, writeFileSync, appendFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cliFor, consoleLang } from "./i18n.mjs";

const SKILL = resolve(dirname(fileURLToPath(import.meta.url)), "..", "skill");

export function init(root = process.cwd(), { force = false, say = cliFor(consoleLang()) } = {}) {
  const done = [];
  const put = (rel, text) => {
    const p = join(root, rel);
    if (existsSync(p) && !force) { done.push(say.skipped(rel)); return; }
    mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, text); done.push(say.wrote(rel));
  };
  const skill = readFileSync(join(SKILL, "SKILL.md"), "utf8");
  put(".claude/skills/uxrover/SKILL.md", skill);               // Claude Code
  put(".uxrover/SKILL.md", skill);                              // Cursor / Codex read it from here
  put(".cursor/rules/uxrover.mdc", readFileSync(join(SKILL, "cursor.mdc"), "utf8"));
  mkdirSync(join(root, ".uxrover", "reports"), { recursive: true });
  mkdirSync(join(root, ".uxrover", "shots"), { recursive: true });
  const gi = join(root, ".gitignore");
  const has = existsSync(gi) ? readFileSync(gi, "utf8") : "";
  if (!/^\.uxrover\/shots\/?$/m.test(has)) { appendFileSync(gi, `${has && !has.endsWith("\n") ? "\n" : ""}# UXRover screenshots stay local\n.uxrover/shots/\n`); done.push(say.gitignore); }
  const agents = join(root, "AGENTS.md");
  if (existsSync(agents) && !readFileSync(agents, "utf8").includes(".uxrover/SKILL.md")) {
    appendFileSync(agents, "\n## UXRover\nWhen the user asks to check UX or run UXRover, follow the steps in `.uxrover/SKILL.md`.\n"); done.push(say.agents);
  }
  return done;
}
