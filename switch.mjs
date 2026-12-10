import {
  readFileSync,
  writeFileSync,
  mkdtempSync,
  mkdirSync,
  rmSync,
  lstatSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
export const themes = ["editorial", "marketplace"];
const digest = (data) => createHash("sha256").update(data).digest("hex");
function checkedFile(root, path) {
  let current = root;
  for (const name of path.split("/")) {
    current = join(current, name);
    if (lstatSync(current).isSymbolicLink())
      throw Error("Theme sources must be regular checkout files.");
  }
  return readFileSync(current, "utf8");
}
function git(args, cwd, options = {}) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8", ...options });
  if (result.error) throw result.error;
  return result;
}
export function plan(root, target) {
  if (!themes.includes(target)) throw Error("Choose editorial or marketplace.");
  const lock = JSON.parse(checkedFile(root, "theme.lock.json"));
  if (lock.version !== 1 || !themes.includes(lock.theme))
    throw Error(
      "Unknown baseline. Inspect this site using the migration skill.",
    );
  const managed = ["theme.css", "layout.tsx"];
  const base = managed.map((name) =>
    checkedFile(root, "themes/" + lock.theme + "/" + name),
  );
  if (digest(JSON.stringify(base)) !== lock.baseHash)
    throw Error(
      "The installed baseline changed. Recover the original version before migrating.",
    );
  const incoming = managed.map((name) =>
    checkedFile(root, "themes/" + target + "/" + name),
  );
  const temp = mkdtempSync(join(tmpdir(), "theme-preview-"));
  const before = {},
    after = {},
    conflicts = {};
  let modified = false;
  try {
    for (const [i, name] of managed.entries()) {
      const path = "src/" + name,
        active = checkedFile(root, path);
      before[path] = active;
      if (active !== base[i]) modified = true;
      for (const [file, data] of Object.entries({
        active,
        base: base[i],
        incoming: incoming[i],
      }))
        writeFileSync(join(temp, file), data);
      const merge = git(
        ["merge-file", "-p", "active", "base", "incoming"],
        temp,
      );
      if (merge.status === null || merge.status > 127)
        throw Error(merge.stderr || "Merge failed");
      if (merge.status !== 0) conflicts[path] = merge.stdout;
      after[path] = merge.stdout;
    }
    if (Object.keys(conflicts).length)
      return { from: lock.theme, target, conflict: true, conflicts };
    before["theme.lock.json"] = checkedFile(root, "theme.lock.json");
    after["theme.lock.json"] =
      JSON.stringify(
        {
          theme: target,
          version: 1,
          baseHash: digest(JSON.stringify(incoming)),
        },
        null,
        2,
      ) + "\n";
    for (const [dir, files] of Object.entries({ a: before, b: after })) {
      mkdirSync(join(temp, dir, "src"), { recursive: true });
      for (const [name, content] of Object.entries(files))
        writeFileSync(join(temp, dir, name), content);
    }
    const diff = git(
      ["diff", "--no-ext-diff", "--no-index", "--no-prefix", "--", "a", "b"],
      temp,
    );
    if (diff.status !== 0 && diff.status !== 1) throw Error(diff.stderr);
    return {
      from: lock.theme,
      target,
      conflict: false,
      modified,
      patch: diff.stdout,
      revision: digest(JSON.stringify([before, after])),
    };
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}
export function apply(root, target, revision) {
  const preview = plan(root, target);
  if (preview.conflict || preview.revision !== revision)
    throw Error(
      "Preview changed or contains conflicts. Review a fresh preview.",
    );
  if (!preview.patch) return preview;
  // git apply resolves patch paths from the repository root, even in a nested starter.
  const top = git(["rev-parse", "--show-toplevel"], root);
  const prefix =
    top.status === 0
      ? git(["rev-parse", "--show-prefix"], root).stdout.trimEnd()
      : "";
  const result = git(
    [
      "apply",
      "--whitespace=nowarn",
      "-p1",
      ...(prefix ? ["--directory=" + prefix] : []),
      "-",
    ],
    top.status === 0 ? top.stdout.trimEnd() : root,
    {
      input: preview.patch,
    },
  );
  if (result.status !== 0)
    throw Error(result.stderr || "Patch could not be applied.");
  return preview;
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const [action, target, revision] = process.argv.slice(2);
  try {
    if (!["preview", "apply"].includes(action))
      throw Error(
        "Usage: node switch.mjs preview THEME or apply THEME REVIEWED_REVISION",
      );
    const result =
      action === "preview"
        ? plan(process.cwd(), target)
        : apply(process.cwd(), target, revision);
    console.log(JSON.stringify(result, null, 2));
    if (result.conflict) process.exitCode = 2;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
