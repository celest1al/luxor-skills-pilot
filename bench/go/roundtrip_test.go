package pilot

import (
	"bytes"
	"compress/gzip"
	"encoding/json"
	"io"
	"testing"
)

func TestArchive(t *testing.T) {
	type record struct {
		ID    int
		Value string
	}
	rows := make([]record, 50000)
	for i := range rows {
		rows[i] = record{i, "sample payload"}
	}
	data, err := json.Marshal(rows)
	if err != nil {
		t.Fatal(err)
	}
	for level := 1; level <= 9; level++ {
		var b bytes.Buffer
		w, err := gzip.NewWriterLevel(&b, level)
		if err != nil {
			t.Fatal(err)
		}
		if _, err = w.Write(data); err != nil {
			t.Fatal(err)
		}
		if err = w.Close(); err != nil {
			t.Fatal(err)
		}
		r, err := gzip.NewReader(&b)
		if err != nil {
			t.Fatal(err)
		}
		got, err := io.ReadAll(r)
		if err != nil {
			t.Fatal(err)
		}
		if err = r.Close(); err != nil {
			t.Fatal(err)
		}
		if !bytes.Equal(data, got) {
			t.Fatalf("level %d", level)
		}
	}
}
