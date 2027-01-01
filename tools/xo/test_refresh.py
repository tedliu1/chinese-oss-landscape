import unittest
from refresh import compare


class Review(unittest.TestCase):
    def test_repeat_failure_and_recovery(self):
        baseline = {'a/b/README.md': 'a'*40, 'c/d/README.md': 'b'*40}
        self.assertEqual(compare(baseline, baseline.__getitem__)['unchanged'], 2)
        partial = {'a/b/README.md': 'c'*40}
        result = compare(baseline, partial.__getitem__)
        self.assertEqual(len(result['review']), 1)
        self.assertEqual(result['review'][0]['previous'], 'a'*40)
        self.assertEqual(result['failures'][0]['source'], 'c/d/README.md')
        self.assertEqual(compare(baseline, partial.__getitem__), result)
        self.assertEqual(compare(baseline, baseline.__getitem__)['unchanged'], 2)
        self.assertEqual(len(compare(baseline, lambda _: None)['failures']), 2)
