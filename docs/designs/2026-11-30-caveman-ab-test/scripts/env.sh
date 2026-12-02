# Source this before any caveman or test-claude command. It isolates everything into the scratchpad.
S="/c/Users/<user>/AppData/Local/Temp/claude/c12f430aa5d872ff/37f86f7d-b4c4-43d4-827d-218e2489c8ce/scratchpad/cave"
SW='<testdir>'
TCLAUDE='C:\Users\<user>\AppData\Roaming\Claude\claude-code\2.1.330\9424831ad51c\claude.exe'; export TCLAUDE
# Drop every variable the desktop app set for this session, so test runs are plain CLI runs.
for v in $(env | grep -oE '^(CLAUDE[A-Z_]*|ANTHROPIC[A-Z_]*|CLAUDECODE)=' | tr -d '='); do unset "$v"; done
export HOME="$SW\\home" USERPROFILE="$SW\\home"
export CAVEMAN_HOME="$SW\\cavehome"
export DO_NOT_TRACK=1 CAVEMAN_TELEMETRY=0 CAVEMAN_CACHE_WARM=off CAVEMAN_WORK_TAGS=0
export DISABLE_TELEMETRY=1 DISABLE_ERROR_REPORTING=1 DISABLE_AUTOUPDATER=1
export CAVE="$S/cli/node_modules/.bin/caveman"
export CLAUDE_CONFIG_DIR="$SW\\cfg-plain"
export PATH="/c/Users/<user>/AppData/Roaming/Claude/claude-code/2.1.330/9424831ad51c:$PATH"
export CAVEMAN_PROXY_BIN="$SW\bin\caveman-proxy.exe" CAVEMAN_ENGINE_BIN="$SW\bin\caveman-engine.exe" CAVEMAN_MCP_BIN="$SW\bin\caveman-mcp.exe"
export LOCALAPPDATA="$SW\home\AppData\Local" APPDATA="$SW\home\AppData\Roaming" XDG_CONFIG_HOME="$SW\home\.config" XDG_DATA_HOME="$SW\home\.local\share" XDG_STATE_HOME="$SW\home\.local\state" XDG_CACHE_HOME="$SW\home\.cache"
export SW
export PATH="/c/Users/<user>/.pyenv/pyenv-win/versions/3.13.1:/c/Users/<user>/.pyenv/pyenv-win/versions/3.13.1/Scripts:$PATH"
