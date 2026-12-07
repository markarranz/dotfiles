import os
from pathlib import Path
import subprocess
import time


GIB = 1024**3
REMINDER_SECONDS = 4 * 60 * 60


def main():
    usage = os.statvfs("/")
    free = usage.f_bavail * usage.f_frsize
    state = Path(os.environ["STATE_DIRECTORY"]) / "last-alert"

    if free < 100 * GIB:
        urgency, threshold, title = "critical", 100, "Disk space critically low"
    elif free < 150 * GIB:
        urgency, threshold, title = "normal", 150, "Disk space low"
    else:
        state.unlink(missing_ok=True)
        return

    if state.exists() and state.read_text() == urgency:
        if time.time() - state.stat().st_mtime < REMINDER_SECONDS:
            return

    message = f"{free / GIB:.1f} GiB available on /. Alert threshold is {threshold} GiB."
    print(message, flush=True)
    result = subprocess.run(
        ["/usr/bin/notify-send", "--app-name=Storage", f"--urgency={urgency}", title, message],
        timeout=15,
        check=False,
    )
    if result.returncode == 0:
        state.write_text(urgency)


if __name__ == "__main__":
    main()
