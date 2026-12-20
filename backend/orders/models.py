from django.db import models
from django.db.models import Sum


class Payer(models.Model):
    name = models.CharField(max_length=255)
    inn = models.CharField("ИНН", max_length=12)
    kpp = models.CharField("КПП", max_length=9, blank=True)
    address = models.CharField(max_length=500, blank=True)
    email = models.EmailField(blank=True)
    is_fictional = models.BooleanField(default=False)
    note = models.CharField(max_length=500, blank=True)

    def __str__(self) -> str:
        return f"{self.name} (ИНН {self.inn})"


class Order(models.Model):
    """Заявка покупателя. Статус обработки и статус оплаты — два независимых измерения."""

    class Status(models.TextChoices):
        RECEIVED = "received", "Заявка получена"
        MATCHING = "matching", "Подбираем товары"
        OFFER_READY = "offer_ready", "Предложение готово"
        FULFILLMENT = "fulfillment", "Комплектуем заказ"
        SHIPPED = "shipped", "Отгружено"
        COMPLETED = "completed", "Выполнено"
        CANCELLED = "cancelled", "Отменено"

    class PaymentStatus(models.TextChoices):
        UNPAID = "unpaid", "Не оплачено"
        PARTIALLY_PAID = "partially_paid", "Оплачено частично"
        PAID = "paid", "Оплачено"
        REFUNDED = "refunded", "Возврат"

    number = models.CharField(max_length=32, unique=True)
    payer = models.ForeignKey(Payer, on_delete=models.PROTECT, related_name="orders")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.RECEIVED)
    payment_status = models.CharField(
        max_length=20, choices=PaymentStatus.choices, default=PaymentStatus.UNPAID
    )
    currency = models.CharField(max_length=3, default="RUB")
    processing_note = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Заявка №{self.number}"

    @property
    def total_count(self) -> int:
        return self.items.count()

    @property
    def processed_count(self) -> int:
        return self.items.filter(status=OrderItem.Status.MATCHED).count()

    @property
    def total_kopecks(self) -> int:
        """Итог только по оценённым позициям."""
        return (
            self.items.filter(status=OrderItem.Status.MATCHED).aggregate(s=Sum("line_total_kopecks"))["s"]
            or 0
        )


class OrderItem(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Ожидает подбора"
        MATCHED = "matched", "Подобрано"
        UNAVAILABLE = "unavailable", "Нет в наличии"

    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    position = models.PositiveIntegerField()
    client_name = models.CharField(max_length=500)
    supplier_name = models.CharField(max_length=500, blank=True, null=True)
    supplier_sku = models.CharField(max_length=64, blank=True, null=True)
    quantity = models.DecimalField(max_digits=12, decimal_places=3)
    unit = models.CharField(max_length=16)
    unit_price_kopecks = models.BigIntegerField(blank=True, null=True)
    line_total_kopecks = models.BigIntegerField(blank=True, null=True)
    shipping_eta = models.CharField(max_length=255, blank=True, null=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)

    class Meta:
        ordering = ["position"]
        constraints = [
            models.UniqueConstraint(fields=["order", "position"], name="unique_item_position"),
        ]

    def __str__(self) -> str:
        return f"{self.position}. {self.client_name}"


class Invoice(models.Model):
    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name="invoice")
    number = models.CharField(max_length=64)
    file = models.FileField(upload_to="invoices/")
    is_training = models.BooleanField(default=False)
    note = models.CharField(max_length=500, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self) -> str:
        return self.number
