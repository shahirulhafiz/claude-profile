cd /work/runs/webapi
git checkout -q -- . ; git clean -fdq src
{ echo "root = true"; echo "[*.cs]"; grep -vE '^(#|is_global|global_level|$)' /work/pack/standards/dotnet/standards.globalconfig; } > .editorconfig
dotnet format Case.slnx -v q; echo "format exit $?"
git diff --stat
dotnet build Case.slnx -nologo -clp:NoSummary 2>&1 | grep -oE "error IDE[0-9]+" | sort | uniq -c; echo "(build errors listed above; none = clean)"
git checkout -q -- . ; rm .editorconfig
echo "--- global.json probe"
mkdir -p /tmp/gj && cd /tmp/gj && printf '{"sdk":{"version":"10.0.100","rollForward":"latestPatch"}}' > global.json && dotnet --version 2>&1 | grep -iE "sdk|version|global" | head -4
printf '{"sdk":{"version":"10.0.100","rollForward":"latestFeature"}}' > global.json && echo "latestFeature -> $(dotnet --version)"
