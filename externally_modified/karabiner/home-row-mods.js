function homeRowMods() {
  var hands = [
    [["a", "left_control"], ["s", "left_option"], ["d", "left_command"], ["f", "left_shift"]],
    [["j", "right_shift"], ["k", "right_command"], ["l", "right_option"], ["semicolon", "right_control"]]
  ];
  var keys = [
    "q w e r t a s d f g z x c v b escape 1 2 3 4 5 tab caps_lock",
    "y u i o p open_bracket close_bracket backslash h j k l semicolon quote n m comma period slash spacebar return_or_enter 6 7 8 9 0 hyphen equal_sign delete_or_backspace left_arrow up_arrow down_arrow right_arrow page_up page_down"
  ].map(function (row) { return row.split(" "); });
  var rules = [];

  function variable(name, active) {
    return {name: name, type: active ? "variable_if" : "variable_unless", value: 1};
  }

  function set(name, value) {
    return {set_variable: {name: name, value: value}};
  }

  function key(code) {
    return {key_code: code};
  }

  function modified(code, modifier) {
    return {key_code: code, modifiers: [modifier]};
  }

  function add(rule) {
    rule.type = "basic";
    rules.push(rule);
  }

  function chords(hand, remaining, chosen) {
    if (remaining) {
      hand.forEach(function (entry) {
        if (chosen.indexOf(entry) < 0) chords(hand, remaining - 1, chosen.concat([entry]));
      });
      return;
    }
    var letters = chosen.map(function (entry) { return entry[0]; });
    var mods = chosen.map(function (entry) { return entry[1]; });
    var taps = letters.map(key);
    taps[0].halt = true;
    add({
      conditions: [variable("__layer", false)],
      from: {
        modifiers: {mandatory: [], optional: ["any"]},
        simultaneous: letters.map(key),
        simultaneous_options: {key_down_order: "strict"}
      },
      parameters: {},
      to: [{key_code: mods[0], lazy: true, modifiers: mods.slice(1)}],
      to_if_alone: taps
    });
  }

  function layer(entry, sameHand, otherHand) {
    var letter = entry[0], mod = entry[1];
    var name = "layer-" + letter, start = name + "-start", replay = name + "-replay";
    add({
      conditions: [variable(name, false), variable("__layer", false)],
      from: {key_code: letter, modifiers: {optional: ["any"]}},
      to: [set(name, 1), set("__layer", 1), set(start, 1), set(replay, 1)],
      to_after_key_up: [set(name, 0), set("__layer", 0), set(start, 0)],
      to_if_alone: [set(replay, 0), key(letter)],
      to_if_held_down: [set(start, 0), {key_code: mod, lazy: false, modifiers: []}]
    });

    function mapKey(next, opposite) {
      add({
        conditions: [variable(start, false), variable(name, true)],
        from: key(next), to: [modified(next, mod)]
      });
      var rule = {conditions: [variable(start, true), variable(name, true)], from: key(next)};
      if (opposite) {
        var released = [variable(name, false)];
        var pending = released.concat([variable(replay, true)]);
        var replayTap = [
          {conditions: pending, key_code: letter},
          {conditions: pending, set_variable: {name: replay, value: 0}}
        ];
        var finish = set(start, 0);
        finish.halt = true;
        rule.to_after_key_up = [
          {conditions: [variable(name, true)], key_code: next, modifiers: [mod]}
        ].concat(replayTap, [{conditions: released, key_code: next}, finish]);
        rule.to_delayed_action = {
          to_if_canceled: replayTap.concat([{conditions: released, halt: true, key_code: next}]),
          to_if_invoked: []
        };
      } else {
        rule.to = [key(letter), key(next), set(start, 0)];
      }
      add(rule);
    }

    otherHand.forEach(function (next) { mapKey(next, true); });
    sameHand.forEach(function (next) { mapKey(next, false); });
    add({
      conditions: [variable(name, true)],
      from: {pointing_button: "button1"},
      to: [{modifiers: [mod], pointing_button: "button1"}]
    });
  }

  hands.forEach(function (hand) {
    chords(hand, 3, []);
    chords(hand, 2, []);
  });
  hands.forEach(function (hand, i) {
    hand.forEach(function (entry) { layer(entry, keys[i], keys[1 - i]); });
  });
  return {
    description: "HRM: Home Row Mods hold a or ; for ⌃, s or l for ⌥, d or k for ⌘, f or j for ⇧",
    manipulators: rules
  };
}

homeRowMods();
