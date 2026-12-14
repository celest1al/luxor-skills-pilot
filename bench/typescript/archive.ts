type Row = { id: number; value: string };
const rows: Row[] = Array.from({ length: 50000 }, (_, id) => ({ id, value: "sample payload" }));
for (let pass = 0; pass < 30; pass++) {
  const result: Row[] = JSON.parse(JSON.stringify(rows));
  if (result.length !== rows.length || result.some((row, i) => row.id !== i || row.value !== rows[i].value)) {
    throw new Error("JSON round trip failed");
  }
}
console.log("30 round trips passed");
