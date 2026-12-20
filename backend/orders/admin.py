from django.contrib import admin

from .models import Invoice, Order, OrderItem, Payer


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0


class InvoiceInline(admin.StackedInline):
    model = Invoice
    extra = 0


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["number", "payer", "status", "payment_status", "updated_at"]
    list_filter = ["status", "payment_status"]
    search_fields = ["number", "payer__name", "payer__inn"]
    inlines = [OrderItemInline, InvoiceInline]


admin.site.register(Payer)
