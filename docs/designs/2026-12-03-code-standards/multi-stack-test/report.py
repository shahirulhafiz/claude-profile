"""Summarise SARIF logs and dump files from runs/ into a Markdown report."""
import json, os, sys, glob, collections

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "runs")
MAPPED = ["IDE0005", "IDE0007", "IDE0008", "IDE0011", "IDE0040", "IDE0055", "IDE0161", "IDE1006"]


def read(p, default=""):
    try:
        with open(p, encoding="utf-8-sig", errors="replace") as f:
            return f.read().strip()
    except OSError:
        return default


def sarif_results(folder):
    out = []
    for s in glob.glob(os.path.join(folder, "*.sarif")):
        try:
            data = json.loads(read(s, "{}"))
        except json.JSONDecodeError as e:
            out.append(("BADJSON", "error", os.path.basename(s), 0, str(e)))
            continue
        for run in data.get("runs", []):
            for r in run.get("results", []):
                loc = (r.get("locations") or [{}])[0].get("physicalLocation", {})
                uri = loc.get("artifactLocation", {}).get("uri", "")
                line = loc.get("region", {}).get("startLine", 0)
                sup = "S" if r.get("suppressions") else ""
                out.append((r.get("ruleId"), r.get("level", "warning") + sup, uri.split("/src/")[-1].split("/.check-out/")[-1], line,
                            (r.get("message", {}).get("text") or "")[:90]))
    return out


def dumps(folder):
    d = {}
    for p in glob.glob(os.path.join(folder, "*.dump.txt")):
        d[os.path.basename(p)] = read(p).splitlines()
    return d


def summarise(results, only_errors=True):
    c = collections.Counter((code, lvl) for code, lvl, *_ in results if not only_errors or lvl == "error")
    return ", ".join(f"{code}x{n}" for (code, lvl), n in sorted(c.items())) or "none"


lines = ["# Standards Pack: multi-stack run", "", f"SDK: {read(os.path.join(ROOT, 'sdk.txt'))}", ""]
lines += ["| Case | new | template build (a) | dotnet format | after format (b) | violations (c) | missing mapped codes in (c) | canary |",
          "|---|---|---|---|---|---|---|---|"]
detail = []
for case in sorted(os.listdir(ROOT)):
    d = os.path.join(ROOT, case)
    if not os.path.isdir(d):
        continue
    row = [case, read(os.path.join(d, "new.exit"), "-")]
    for ph in ["a"]:
        ex = read(os.path.join(d, f"build-{ph}.exit"), "-")
        res = sarif_results(os.path.join(d, "standards", f".check-out-{ph}"))
        row.append(f"exit {ex}: {summarise(res)}" if ex != "-" else "-")
    row.append(read(os.path.join(d, "format.exit"), "-"))
    missing = "-"
    for ph in ["b", "c"]:
        ex = read(os.path.join(d, f"build-{ph}.exit"), "-")
        res = sarif_results(os.path.join(d, "standards", f".check-out-{ph}"))
        row.append(f"exit {ex}: {summarise(res)}" if ex != "-" else "-")
        if ph == "c" and ex != "-":
            got = {code for code, lvl, f, *_ in res if lvl == "error" and f.endswith("Violations.cs")}
            missing = ", ".join(c for c in MAPPED if c not in got) or "none"
    row.append(missing)
    cex = read(os.path.join(d, "build-canary.exit"), "-")
    if cex != "-":
        cres = sarif_results(os.path.join(d, "standards", ".check-out", "canary-log"))
        got = {code for code, lvl, *_ in cres if lvl == "error"}
        miss = [c for c in MAPPED if c not in got]
        cs = [code for code, *_ in cres if code and code.startswith("CS")]
        row.append(f"exit {cex}; missing {','.join(miss) or 'none'}; CS {','.join(sorted(set(cs))) or 'none'}")
    else:
        row.append("-")
    lines.append("| " + " | ".join(row) + " |")

    detail.append(f"\n## {case}\n")
    for ph in ["a", "b", "c"]:
        folder = os.path.join(d, "standards", f".check-out-{ph}")
        res = sarif_results(folder)
        if not os.path.isdir(folder):
            continue
        detail.append(f"### phase {ph} (exit {read(os.path.join(d, f'build-{ph}.exit'))}), {len(glob.glob(os.path.join(folder, '*.sarif')))} SARIF logs")
        for r in sorted(set(res))[:60]:
            detail.append(f"- {r[0]} {r[1]} {r[2]}:{r[3]} {r[4]}")
        for name, dl in dumps(folder).items():
            keep = [l for l in dl if l.split("=")[0] in ("tfm", "EnforceCodeStyleInBuild", "GenerateDocumentationFile", "TreatWarningsAsErrors", "StandardsVersion", "globalconfig", "editorconfig")]
            detail.append(f"  - dump {name}: " + "; ".join(k.replace(ROOT, "") for k in keep))
    rf = glob.glob(os.path.join(d, "standards", ".check-out-refs", "*.refs.txt"))
    if rf or os.path.exists(os.path.join(d, "refs.exit")):
        detail.append(f"### refs (exit {read(os.path.join(d, 'refs.exit'))}): " + "; ".join(
            os.path.basename(p) + " -> " + ",".join(l.replace(ROOT, "") for l in read(p).splitlines() if l.startswith("ref=")) for p in rf))
    fl = read(os.path.join(d, "format.log"))
    if fl:
        detail.append("### dotnet format log (first lines)\n```\n" + "\n".join(fl.splitlines()[:15]) + "\n```")
    bl = [l for ph in "abc" for l in read(os.path.join(d, f"build-{ph}.log")).splitlines() if (" error " in l and "IDE" not in l)]
    if bl:
        detail.append("### non-IDE build errors\n```\n" + "\n".join(sorted(set(x.replace(ROOT, "") for x in bl))[:15]) + "\n```")

out = "\n".join(lines + detail) + "\n"
with open(os.path.join(os.path.dirname(ROOT), "results.md"), "w", encoding="utf-8") as f:
    f.write(out)
print("\n".join(lines))
