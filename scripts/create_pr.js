#!/usr/bin/env node
const { execSync } = require("child_process");
const fs = require("fs");

const repo = process.env.REPO;
const issue = process.env.ISSUE_NUMBER;
const status = process.env.STATUS;
const message = process.env.MESSAGE || "";
const title = process.env.TITLE || "";
const year = process.env.YEAR || "";
const slug = process.env.SLUG || "";

function run(cmd) {
  return execSync(cmd, { encoding: "utf8" });
}

function step(name, fn) {
  try {
    return fn();
  } catch (e) {
    console.error(`[create-pr] step "${name}" failed: ${e.message}`);
    if (e.stderr) console.error(String(e.stderr));
    process.exit(1);
  }
}

function comment(body) {
  step("comment issue", () => run(`gh issue comment ${issue} --repo ${JSON.stringify(repo)} --body ${JSON.stringify(body)}`));
}

if (status !== "ok") {
  comment(message || "This issue could not be processed as a game submission.");
  process.exit(0);
}

const branch = `submission/${issue}-${slug}`;

const existing = step("list prs", () =>
  run(`gh pr list --head ${JSON.stringify(branch)} --repo ${JSON.stringify(repo)} --state all --json number`)
);
if (JSON.parse(existing).length) {
  comment("A pull request already exists for this submission.");
  process.exit(0);
}

step("git config", () => {
  run('git config user.name "github-actions[bot]"');
  run('git config user.email "41898282+github-actions[bot]@users.noreply.github.com"');
});
step("branch", () => run(`git checkout -b ${JSON.stringify(branch)}`));
step("add", () => run(`git add ${JSON.stringify(`games/${year}/${slug}`)}`));
step("commit", () => run(`git commit -m ${JSON.stringify(`Add submission: ${title} (${year})`)}`));
step("push", () => run(`git push -u origin ${JSON.stringify(branch)}`));

const prUrl = step("create pr", () =>
  run(
    `gh pr create --base main --head ${JSON.stringify(branch)} --repo ${JSON.stringify(repo)} ` +
      `--title ${JSON.stringify(`[${year}] ${title} (issue #${issue})`)} ` +
      `--body ${JSON.stringify(`Student game submission. Review the files under games/${year}/${slug}/ and merge to publish. Source issue: #${issue}.`)}`
  ).trim()
);

step("label issue", () => run(`gh issue edit ${issue} --repo ${JSON.stringify(repo)} --add-label submission`));
comment(`Submission received. Review and merge the pull request to publish your game: ${prUrl}`);
console.log(`[create-pr] created ${prUrl}`);