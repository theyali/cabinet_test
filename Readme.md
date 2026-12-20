# Кабинет покупателя — заявка №853933

Прототип кабинета клиента торговой компании: статус обработки заявки, подобранные товары, итог и скачивание счёта.

> Статус: каркас проекта. Интерфейс покупателя, статусы и публикация — следующие шаги.

## Стек

| Слой | Технологии |
|---|---|
| Frontend | React 19 + TypeScript, Vite |
| Backend | Django 6.1, Django REST Framework |
| БД | PostgreSQL 17 |
| Очереди | Celery 5 + Redis 8 |
| Инфраструктура | Docker Compose |

Фронтенд работает в двух режимах: берёт данные из Django API (`/api/orders/<номер>/`), а если API недоступен —
из статического `public/order.json`. Поэтому одну и ту же сборку можно развернуть как на статическом хостинге, так и вместе с бэкендом.

## Структура

```
backend/          Django-проект (config/ — настройки и Celery, orders/ — модели, API, загрузчик демо-данных)
frontend/         React-приложение (Vite)
materials/        учебные данные: order.json, positions.csv, invoice-demo.pdf
docker-compose.yml
```

## Локальный запуск (Docker)

```bash
cp .env.example .env
```

```bash
docker compose up --build
```

- Frontend: http://localhost:5173
- API: http://localhost:8000/api/orders/853933/
- Админка: http://localhost:8000/admin/ (пользователь: `docker compose exec backend python manage.py createsuperuser`)

При старте backend сам применяет миграции и загружает учебную заявку из `materials/` (`python manage.py load_demo_order`).

## Запуск без Docker

```bash
cd backend && python -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt
```

```bash
python manage.py migrate && python manage.py load_demo_order && python manage.py runserver
```

Без `DATABASE_URL` используется SQLite. Во втором терминале:

```bash
cd frontend && npm install && npm run dev
```

## Тесты

```bash
docker compose exec backend python manage.py test orders
```
