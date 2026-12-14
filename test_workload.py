import hashlib
import unittest
import zlib


class Workload(unittest.TestCase):
    def test_roundtrip(self):
        data = b"".join(hashlib.sha256(str(i).encode()).digest() for i in range(32768))
        for level in range(1, 10):
            with self.subTest(level=level):
                self.assertEqual(data, zlib.decompress(zlib.compress(data, level)))
