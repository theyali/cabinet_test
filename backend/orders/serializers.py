"""Serializers keep the same camelCase shape as materials/order.json,
so the React app can work with either the static file or the API."""

from rest_framework import serializers

from .models import Invoice, Order, OrderItem, Payer


class PayerSerializer(serializers.ModelSerializer):
    isFictional = serializers.BooleanField(source="is_fictional")

    class Meta:
        model = Payer
        fields = ["name", "inn", "kpp", "address", "email", "isFictional", "note"]


class OrderItemSerializer(serializers.ModelSerializer):
    id = serializers.IntegerField(source="position")
    clientName = serializers.CharField(source="client_name")
    supplierName = serializers.CharField(source="supplier_name", allow_null=True)
    supplierSku = serializers.CharField(source="supplier_sku", allow_null=True)
    quantity = serializers.DecimalField(max_digits=12, decimal_places=3, coerce_to_string=False, normalize_output=True)
    unitPriceKopecks = serializers.IntegerField(source="unit_price_kopecks", allow_null=True)
    lineTotalKopecks = serializers.IntegerField(source="line_total_kopecks", allow_null=True)
    shippingEta = serializers.CharField(source="shipping_eta", allow_null=True)

    class Meta:
        model = OrderItem
        fields = [
            "id", "clientName", "supplierName", "supplierSku", "quantity", "unit",
            "unitPriceKopecks", "lineTotalKopecks", "shippingEta", "status",
        ]


class InvoiceSerializer(serializers.ModelSerializer):
    filename = serializers.SerializerMethodField()
    url = serializers.SerializerMethodField()
    isTraining = serializers.BooleanField(source="is_training")

    class Meta:
        model = Invoice
        fields = ["number", "filename", "url", "isTraining", "note"]

    def get_filename(self, obj: Invoice) -> str:
        return obj.file.name.rsplit("/", 1)[-1]

    def get_url(self, obj: Invoice) -> str:
        # Relative URL: works the same behind the Vite dev proxy, nginx or a CDN.
        return obj.file.url


class OrderSerializer(serializers.ModelSerializer):
    paymentStatus = serializers.CharField(source="payment_status")
    processedCount = serializers.IntegerField(source="processed_count")
    totalCount = serializers.IntegerField(source="total_count")
    totalKopecks = serializers.IntegerField(source="total_kopecks")
    processingNote = serializers.CharField(source="processing_note")
    payer = PayerSerializer()
    invoice = InvoiceSerializer(allow_null=True, default=None)
    items = OrderItemSerializer(many=True)

    class Meta:
        model = Order
        fields = [
            "number", "status", "paymentStatus", "processedCount", "totalCount",
            "currency", "totalKopecks", "payer", "invoice", "items", "processingNote",
        ]
