# Source this before any test command. It isolates the test runs into the scratch folder.
SW='<testdir>'
TCLAUDE='C:\Users\<user>\AppData\Roaming\Claude\claude-code\2.1.330\9424831ad51c\claude.exe'; export TCLAUDE
# Drop every variable the desktop app set for this session, so test runs are plain CLI runs.
for v in $(env | grep -oE '^(CLAUDE[A-Z_]*|ANTHROPIC[A-Z_]*|CLAUDECODE)=' | tr -d '='); do unset "$v"; done
export DO_NOT_TRACK=1 DISABLE_TELEMETRY=1 DISABLE_ERROR_REPORTING=1 DISABLE_AUTOUPDATER=1
export SW
export PATH="/c/Users/<user>/.pyenv/pyenv-win/versions/3.13.1:/c/Users/<user>/.pyenv/pyenv-win/versions/3.13.1/Scripts:$PATH"
# HOME, USERPROFILE, APPDATA, LOCALAPPDATA and CLAUDE_CONFIG_DIR are set per arm by run.mjs (home-A or home-B).
