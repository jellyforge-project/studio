FIRST DIVE - correction 2

Extract into a separate folder. From the Studio repository root, run:
  python "PATH\apply_first_dive_fix.py"

If your richer notebook was committed before the first update, use instead:
  python "PATH\apply_first_dive_fix.py" --restore-notebook-from HEAD
Only use HEAD if it contains that richer notebook; otherwise supply its verified commit.
This restores notebook HTML, JS and CSS together and adds tutorial assets without replacing their content. Existing browser progress is not reset. The installer backs up edited files inside .first-dive-backup-*; do not stage that folder. No Git commit or push.

Studio now has six steps, with a distinct spotlight on the Beta testing and Guide buttons. JellyLab's last step spotlights its navigation group. New detection preferences default on; explicit saved off preferences are retained. Detection remains local, in JellyLab only. Update any newer public privacy/guide wording that still says opt-in before publishing.

Test in a private window, or replay via Guide. Check notebook identity, mission cards, hints, rewards, passport, settings and toggle. The supplied older notebook has only nine manual badges plus seven detected milestones, not the richer 24-reward version mentioned in project records; this installer does not invent missing content. Browser fixture tests confirmed six Studio steps and final target alignment; full navigation/browser testing remains necessary. Build and generated parity passed against supplied snapshot. Offline archive not supplied; verify locally.
