const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const configPath = path.join(__dirname, "karabiner.json");
const source = fs.readFileSync(path.join(__dirname, "home-row-mods.js"), "utf8");
const configText = fs.readFileSync(configPath, "utf8");
const config = JSON.parse(configText);
const profile = config.profiles.find((profile) => profile.name === "Home Row Mods");
const rules = profile.complex_modifications.rules;
const index = rules.findIndex((rule) => rule.description?.startsWith("HRM: Home Row Mods"));
assert.notEqual(index, -1, "Could not find the Home Row Mods rule");
const current = rules[index];

function evaluate(code) {
  return JSON.parse(JSON.stringify(vm.runInNewContext(code, {}, {timeout: 1000})));
}

const generated = evaluate(source);
assert.equal(generated.description, current.description);
assert.ok(generated.manipulators.length > 0);

switch (process.argv[2]) {
  case "--check":
    assert.equal(current.eval_js, source, "Embedded JavaScript is out of date");
    console.log(`Embedded rule matches source (${generated.manipulators.length} manipulators).`);
    break;
  case "--sync": {
    if (!current.eval_js) {
      assert.deepEqual(generated.manipulators, current.manipulators, "Migration must preserve rule order and values");
    }
    const start = configText.indexOf(`                    {\n                        "description": ${JSON.stringify(current.description)},\n`);
    assert.notEqual(start, -1, "Unexpected Home Row Mods rule formatting");
    const end = configText.indexOf("\n                    }", start);
    assert.notEqual(end, -1, "Could not find the end of the Home Row Mods rule");
    const replacement = {...current, eval_js: source};
    delete replacement.manipulators;
    const formatted = JSON.stringify(replacement, null, 4).replace(/^/gm, "                    ");
    const updated = configText.slice(0, start) + formatted + configText.slice(end + "\n                    }".length);
    rules[index] = replacement;
    assert.deepEqual(JSON.parse(updated), config, "Sync changed something outside the selected rule");
    if (updated !== configText) fs.writeFileSync(configPath, updated);
    break;
  }
  default:
    console.error("Usage: node sync-home-row-mods.js --check|--sync");
    process.exitCode = 2;
}
