import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from app import calculate_risk, handler


class PlannerTests(unittest.TestCase):
    def setUp(self):
        self.journey = {
            "arrivalTime": "18:15",
            "departureTime": "18:55",
            "transferMinutes": 12,
            "reportedDelayMinutes": 18,
            "uncertaintyMinutes": 12,
            "updateAgeMinutes": 8,
            "alternativeTime": "19:35",
        }

    def test_tight_connection_and_alternative(self):
        result = calculate_risk(self.journey)
        self.assertEqual(result["chancePercent"], 92)
        self.assertEqual(result["expectedBufferMinutes"], 10)
        self.assertEqual(result["alternative"]["bufferAtReportedDelayMinutes"], 50)

    def test_stale_update(self):
        self.assertEqual(calculate_risk(dict(self.journey, updateAgeMinutes=90))["freshness"], "stale")

    def test_overnight_connection(self):
        result = calculate_risk(dict(self.journey, arrivalTime="23:50", departureTime="00:30", alternativeTime=""))
        self.assertEqual(result["scheduledGapMinutes"], 40)

    def test_insufficient_transfer_time(self):
        self.assertEqual(calculate_risk(dict(self.journey, transferMinutes=60))["chancePercent"], 0)

    def test_api_responses(self):
        self.assertEqual(handler({"body": json.dumps(self.journey)}, None)["statusCode"], 200)
        self.assertEqual(handler({"body": "{}"}, None)["statusCode"], 400)


if __name__ == "__main__":
    unittest.main()
