# RepairMaster

Веб-сервис на Django для управления заявками на ремонт оборудования.

В репозитории есть два связанных слоя:

- `RepairMaster` — Django-бэкенд и SSR-интерфейс
- `project` — React/Vite-фронтенд, который ходит в Django API по `/api/v1`

## Возможности

- учет оборудования
- создание и редактирование заявок
- просмотр деталей заявки
- удаление заявок
- фильтрация по статусу, приоритету и оборудованию
- встроенная админка Django

## Быстрый старт

### 1. Бэкенд Django

```bash
python -m venv .venv
.venv\\Scripts\\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

SSR-версия и API будут доступны по адресу `http://127.0.0.1:8000/`.

### 2. Фронтенд React

```bash
cd project
npm install
npm run dev
```

React-интерфейс поднимается отдельно, а во время разработки проксирует запросы к Django через `vite.config.ts`.

## API

Основные JSON-ручки доступны по префиксу `/api/v1`:

- `GET /api/v1/equipment/`
- `GET /api/v1/repair-requests/`
- `POST /api/v1/repair-requests/`
- `GET /api/v1/repair-requests/{id}/`
- `PATCH /api/v1/repair-requests/{id}/`
- `PUT /api/v1/repair-requests/{id}/`
- `DELETE /api/v1/repair-requests/{id}/`
- `GET /api/v1/repair-requests/stats/`

## Тесты

```bash
python manage.py test
```

## Структура

- `repairmaster/` — настройки проекта
- `service_requests/` — бизнес-логика, модели, формы, представления
- `templates/` — шаблоны интерфейса
- `static/` — стили

