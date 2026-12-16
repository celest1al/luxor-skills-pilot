"""Run a language benchmark and report the cases that passed."""
import json
import re
import subprocess
import sys
from pathlib import Path
from xml.etree import ElementTree

language = sys.argv[1]
versions = {"go": ["go", "version"], "python": ["python3", "--version"], "typescript": ["node", "--version"]}
toolchain = subprocess.check_output(versions[language], text=True).strip()
run = subprocess.run(["bash", "bench/run.sh", language], stdout=subprocess.PIPE, text=True)
print(run.stdout, end="")
if run.returncode:
    sys.exit(run.returncode)

if language == "go":
    ids = re.findall(r"^--- PASS: (\S+)", run.stdout, re.MULTILINE)
elif language == "python":
    cases = ElementTree.parse(Path("bench/python/reports/junit.xml")).findall(".//testcase")
    if any(case.find("skipped") is not None for case in cases):
        sys.exit("Unexpected skipped test")
    ids = [case.attrib["classname"] + "." + case.attrib["name"] for case in cases]
else:
    ids = ["archive.roundtrip"] if "30 round trips passed" in run.stdout else []

if not ids:
    sys.exit("No passing test evidence")
tests = [{"id": language + "/" + case, "outcome": "pass"} for case in ids]
print("LUXOR_BENCHMARK_V1", json.dumps({"toolchain": toolchain, "artifacts": [], "tests": tests}, separators=(",", ":")))
