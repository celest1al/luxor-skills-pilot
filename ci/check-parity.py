"""Exercise the shard gate with synthetic reports outside the checkout."""

from pathlib import Path
import subprocess
import sys
import tempfile
from xml.etree import ElementTree as ET

checker = Path(__file__).with_name("parity.py").resolve()
with tempfile.TemporaryDirectory() as tmp:
    reports = Path(tmp, "reports")
    reports.mkdir()

    def write(name, tests):
        suite = ET.Element("testsuite", tests=str(len(tests)))
        for case in tests:
            test = ET.SubElement(suite, "testcase", classname="unit", name=case[0])
            if len(case) > 1:
                ET.SubElement(test, case[1:])
        ET.ElementTree(suite).write(reports / name)

    write("serial.xml", ["a", "b", "c"])
    write("junit-shard-0.xml", ["a"])
    for label, tests, expected in [
        ("complete", ["b", "c"], 0),
        ("missing", ["b"], 1),
        ("overlap", ["a", "b", "c"], 1),
        ("renamed", ["b", "d"], 1),
        ("skip drift", ["bskipped", "c"], 1),
        ("duplicate", ["b", "b", "c"], 1),
        ("failure", ["bfailure", "c"], 1),
        ("empty", [], 1),
    ]:
        write("junit-shard-1.xml", tests)
        result = subprocess.run([sys.executable, checker], cwd=tmp, capture_output=True)
        if result.returncode != expected or b"Traceback" in result.stderr:
            raise SystemExit(f"Unexpected {label} verdict: {result.stderr!r}")
        print("PASS gate", label)
