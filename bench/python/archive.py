import gzip
import json


def verify(level):
    data = json.dumps([{"id": i, "value": "sample payload"} for i in range(50000)]).encode()
    assert gzip.decompress(gzip.compress(data, compresslevel=level)) == data
