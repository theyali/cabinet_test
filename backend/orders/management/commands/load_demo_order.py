import json
from pathlib import Path

from django.conf import settings
from django.core.files import File
from django.core.management.base import BaseCommand
from django.db import transaction

from orders.models import Invoice, Order, OrderItem, Payer

DEFAULT_DIR = Path(settings.BASE_DIR).parent / "materials"


class Command(BaseCommand):
    help = "Загружает учебную заявку из materials/order.json (идемпотентно)."

    def add_arguments(self, parser):
        parser.add_argument("--dir", default=str(DEFAULT_DIR), help="Папка с order.json и PDF-счётом")
        parser.add_argument("--status", default=Order.Status.OFFER_READY, choices=Order.Status.values)

    @transaction.atomic
    def handle(self, *args, **opts):
        src = Path(opts["dir"])
        data = json.loads((src / "order.json").read_text(encoding="utf-8"))
        p = data["payer"]

        old = Order.objects.filter(number=data["number"]).select_related("invoice").first()
        if old is not None:
            if hasattr(old, "invoice"):
                old.invoice.file.delete(save=False)  # don't leave orphaned PDFs on re-seed
            old.delete()
        payer, _ = Payer.objects.update_or_create(
            inn=p["inn"], name=p["name"],
            defaults={
                "kpp": p.get("kpp", ""), "address": p.get("address", ""), "email": p.get("email", ""),
                "is_fictional": p.get("isFictional", False), "note": p.get("note", ""),
            },
        )
        order = Order.objects.create(
            number=data["number"], payer=payer, status=opts["status"],
            payment_status=data.get("paymentStatus", Order.PaymentStatus.UNPAID),
            currency=data.get("currency", "RUB"), processing_note=data.get("processingNote", ""),
        )
        OrderItem.objects.bulk_create(
            OrderItem(
                order=order, position=i["id"], client_name=i["clientName"],
                supplier_name=i["supplierName"], supplier_sku=i["supplierSku"],
                quantity=i["quantity"], unit=i["unit"],
                unit_price_kopecks=i["unitPriceKopecks"], line_total_kopecks=i["lineTotalKopecks"],
                shipping_eta=i["shippingEta"], status=i["status"],
            )
            for i in data["items"]
        )

        inv = data.get("invoice")
        if inv and (src / inv["filename"]).exists():
            invoice = Invoice(order=order, number=inv["number"], is_training=inv.get("isTraining", False),
                              note=inv.get("note", ""))
            target = Invoice.file.field.generate_filename(invoice, inv["filename"])
            if invoice.file.storage.exists(target):
                invoice.file.storage.delete(target)
            with open(src / inv["filename"], "rb") as fh:
                invoice.file.save(inv["filename"], File(fh), save=True)

        expected = data.get("totalKopecks")
        if expected is not None and expected != order.total_kopecks:
            raise ValueError(f"Итог не сходится: {order.total_kopecks} != {expected}")

        self.stdout.write(self.style.SUCCESS(
            f"Заявка №{order.number}: {order.processed_count}/{order.total_count} позиций, "
            f"итог {order.total_kopecks / 100:,.2f} ₽".replace(",", " ")
        ))
