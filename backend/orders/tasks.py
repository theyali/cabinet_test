from celery import shared_task

from .models import Order


@shared_task
def recalculate_order(order_number: str) -> dict:
    """Пример фоновой задачи: пересчёт сводки заявки (в проде — синк с учётной системой)."""
    order = Order.objects.get(number=order_number)
    return {
        "number": order.number,
        "processed": order.processed_count,
        "total": order.total_count,
        "totalKopecks": order.total_kopecks,
    }
