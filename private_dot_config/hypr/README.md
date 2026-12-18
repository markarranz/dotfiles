# Hyprland

[Hyprland](https://hyprland.org/) is a dynamic tiling Wayland compositor (window manager) with smooth animations, rounded corners, and a highly scriptable configuration. It manages window placement, workspaces, keybindings, and multi-monitor setups.

## Prerequisites

- [Hyprland](https://hyprland.org/)
- [hyprlock](https://github.com/hyprwm/hyprlock) -- lock screen
- [hypridle](https://github.com/hyprwm/hypridle) -- idle management (dim screen, lock, suspend)
- [hyprpaper](https://github.com/hyprwm/hyprpaper) -- wallpaper manager
- [hyprsunset](https://github.com/hyprwm/hyprsunset) -- blue light filter (night mode)
- [uwsm](https://github.com/Vladimir-csp/uwsm) -- session manager for Hyprland
- [Kitty](https://sw.kovidgoyal.net/kitty/) -- default terminal
- [walker](https://github.com/abenz1267/walker) -- application launcher + clipboard (via [Elephant](https://github.com/abenz1267/elephant))
- [nautilus](https://apps.gnome.org/Nautilus/) -- file manager
- [Firefox](https://www.mozilla.org/firefox/) -- default browser
- [brightnessctl](https://github.com/Haikarainen/brightnessctl) -- keyboard backlight control (laptop)

## Overview

The main config now uses native Hyprland Lua (`hyprland.lua`), with hardware-specific settings split into `hardware.lua.tmpl` (adapts to chassis type):

| Setting | Laptop | Desktop |
|---------|--------|---------|
| Monitor | 2880x1800 @ 60 Hz, 1.5x scale | 3840x1600 @ 175 Hz, 10-bit |
| Gaps | 0 px | 5 px |
| Blur | Disabled (performance) | Enabled, 3 passes |

### Layout

- **Tiling:** dwindle (binary split)
- **Border:** 3 px gradient (pink to sky)
- **Rounding:** 5 px corner radius
- **Snap:** Enabled

### Companion Utilities

| File | Purpose |
|------|---------|
| `hyprland.lua` | Main compositor config (Lua: keybindings, rules, appearance, autostart) |
| `hardware.lua.tmpl` | Hardware-specific overrides (monitor, gaps, blur, touchpad, screenshots) |
| `hyprlock.conf` | Lock screen appearance (background image, clock, input field) |
| `hypridle.conf` | Idle timers: dim at 2.5 min, lock at 5 min, screensaver after 5 min if still unlocked, suspend at 10 min |
| `hyprpaper.conf` | Wallpaper assignment |
| `hyprsunset.conf` | Color temperature schedule (6000 K daytime, 4000 K evening) |
| `scripts/kbbacklight` | Keyboard backlight brightness control script |
| `themes/catppuccin-mocha.lua` | External Catppuccin palette used by `hyprland.lua` |

### Autostarted Programs

- **ashell** -- status bar / system panel
- **walker** -- application launcher daemon (listens on a Unix socket)

On Endy, login entries open Steam on the ASUS and Discord and ChatGPT on the LG.

### Wallpaper rotation

Press **Super+W** to advance both displays and the lockscreen. The Hyprpaper
service starts an hourly timer. Hyprlock checks for changes every 30 seconds
while locked. Both use the selection at `~/.local/state/hypr-wallpaper/current`.

Keep the original at `~/Pictures/catppuccin.png`. Run
`~/.config/hypr/scripts/wallpaper fetch` once on a new machine or after
clearing the cache. The helper requests 2560-pixel-wide NASA renditions,
keeps their aspect ratios and skips existing files. Rotation works offline
and skips missing images. After installing the systemd units, run
`systemctl --user daemon-reload` and `systemctl --user restart hyprpaper`.

- [Roman](https://science.nasa.gov/mission/roman-space-telescope/first-images/) — Orion Nebula, Fornax A, Galactic Center and Abell 3128.
- [Webb](https://science.nasa.gov/mission/webb/) — Cosmic Cliffs, Rho Ophiuchi, Stephan’s Quintet and Tarantula Nebula.

### Rocket League screensaver

Hypridle starts the overlay after 301 seconds without keyboard or pointer input.
The extra second lets Hyprlock start first when the session can lock normally.
The overlay skips a locked session, visible Steam games, Gamescope and visible
windows that inhibit idle. Ashell's manual inhibitor still allows the overlay.
The screensaver does not lock the session.

One FFmpeg decoder sends the same muted 2560×1440, 60 fps video to both
screens. Clips play in random order. At 20 minutes
of total idle time the overlay turns black. An empty cache gives a black
screen immediately. Keyboard or pointer activity stops the service.

On Arch, install the dependencies in `install.sh`, apply the dotfiles, then run
`systemctl --user enable --now hypr-screensaver-cache.timer` and
`systemctl --user start --no-block hypr-screensaver-cache.service`.
The timer checks Rocket League FX every six hours. It keeps the three
latest regular videos in `${XDG_CACHE_HOME:-~/.cache}/hypr-screensaver`.
The updater selects the highest resolution up to 1440p and 60 fps that fits
each 1,535 MiB slot, preferring AV1 at equal resolution and frame rate.
Three clips and one staging slot fit within 6 GiB. The updater reserves
10 GiB of free space and validates each replacement before retiring a clip.

Check refresh failures with `journalctl --user -u hypr-screensaver-cache.service`.
Disable automatic downloads with `systemctl --user disable --now hypr-screensaver-cache.timer`.
