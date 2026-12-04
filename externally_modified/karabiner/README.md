# Karabiner

`karabiner.json` is symlinked into the live Karabiner config. Edit `home-row-mods.js` to change the Home Row Mods rule. Run the sync script to embed that JavaScript into the existing rule without changing other settings.

```sh
node externally_modified/karabiner/sync-home-row-mods.js --sync
node externally_modified/karabiner/sync-home-row-mods.js --check
/Applications/Karabiner-Elements.app/Contents/Helpers/karabiner_cli \
  --lint-complex-modifications externally_modified/karabiner/home-row-mods.js
```

The JavaScript preserves the order of the original rule from [Gregorias and a-b](https://github.com/pqrs-org/KE-complex_modifications/blob/main/public/json/home_row_mods.json). Its first migration was checked against all 1,016 original manipulators with Karabiner's own JavaScript engine.
