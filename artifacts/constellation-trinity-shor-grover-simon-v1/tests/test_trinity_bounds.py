import unittest, json
from pathlib import Path

class TestTrinityBounds(unittest.TestCase):
    def setUp(self):
        self.root = Path(__file__).resolve().parent.parent
        with open(self.root / "reports" / "shor_grover_simon_trinity_report.json") as f:
            self.report = json.load(f)

    def test_simon_ideal_mean_bounded(self):
        mean_val = float(self.report["metrics"]["simonIdealMean"].split()[0])
        self.assertTrue(7.0 <= mean_val <= 12.0)

    def test_pure_simon_beats_hybrid_in_exact_oracle(self):
        best = self.report["bestSimonResidual"]
        self.assertFalse(best["hybridWins"])

    def test_prior_costs_exist(self):
        self.assertTrue(len(self.report["groverPriorCosts"]) > 0)

if __name__ == "__main__":
    unittest.main()