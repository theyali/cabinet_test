#!/bin/sh
set -e
# Only the web container runs migrations and seeds; celery reuses the same image with RUN_MIGRATIONS=0
if [ "${RUN_MIGRATIONS:-1}" = "1" ]; then
  python manage.py migrate --noinput
  python manage.py collectstatic --noinput >/dev/null
  python manage.py load_demo_order
fi
exec "$@"
