"""Compare the pilot's serial pytest results with both worker artifacts."""

import xml.etree.ElementTree as ET


def cases(path):
    records = {}
    for case in ET.parse(path).iter("testcase"):
        key = (case.attrib["classname"], case.attrib["name"])
        if (
            key in records
            or case.find("failure") is not None
            or case.find("error") is not None
        ):
            raise SystemExit(f"Duplicate or unsuccessful test in {path}: {key}")
        records[key] = "skipped" if case.find("skipped") is not None else "passed"
    if not records:
        raise SystemExit(f"Empty test report: {path}")
    return records


serial = cases("reports/serial.xml")
a = cases("reports/junit-shard-0.xml")
b = cases("reports/junit-shard-1.xml")
if a.keys() & b.keys() or (a | b) != serial or "passed" not in serial.values():
    raise SystemExit("Shard overlap, missing tests, skip drift or no passes")
for identity, outcome in sorted(serial.items()):
    print("MATCH", *identity, outcome)
