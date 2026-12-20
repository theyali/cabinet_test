from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient


class OrderApiTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("load_demo_order", verbosity=0)

    def test_order_detail_matches_materials(self):
        resp = APIClient().get("/api/orders/853933/")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertEqual(data["totalKopecks"], 13178600)
        self.assertEqual(data["processedCount"], 9)
        self.assertEqual(data["totalCount"], 10)
        self.assertEqual(data["paymentStatus"], "unpaid")
        pending = [i for i in data["items"] if i["status"] == "pending"]
        self.assertEqual(len(pending), 1)
        self.assertIsNone(pending[0]["lineTotalKopecks"])
        self.assertTrue(data["invoice"]["url"].endswith(".pdf"))

    def test_unknown_order_404(self):
        self.assertEqual(APIClient().get("/api/orders/000/").status_code, 404)
