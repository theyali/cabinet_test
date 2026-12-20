from rest_framework import generics

from .models import Order
from .serializers import OrderSerializer


class OrderDetailView(generics.RetrieveAPIView):
    """GET /api/orders/<number>/ — заявка целиком (прототип: без авторизации)."""

    queryset = Order.objects.select_related("payer", "invoice").prefetch_related("items")
    serializer_class = OrderSerializer
    lookup_field = "number"
