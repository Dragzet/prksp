# API спецификация для фронтенда

## 1. Контекст

Текущий проект реализован на серверных Django-шаблонах (SSR) и уже содержит рабочие CRUD-маршруты.
Для фронтенд-команды ниже дано:

- текущее поведение маршрутов (что уже работает),
- целевой JSON API-контракт (что удобно для SPA и мобильного клиента).

Базовый префикс целевого API: `/api/v1`.

## 2. Модель данных

### 2.1 Сущность `equipment`

```json
{
  "id": 12,
  "inventory_number": "INV-100",
  "name": "Токарный станок",
  "model_name": "TS-500",
  "location": "Цех 2"
}
```

### 2.2 Сущность `repair_request`

```json
{
  "id": "45",
  "title": "Шум в моторе",
  "description": "Посторонний звук после запуска",
  "equipment_name": "Токарный станок",
  "equipment_serial": "INV-100",
  "status": "new",
  "priority": "high",
  "assigned_to": "Иван Кузнецов",
  "requester_name": "Алексей Смирнов",
  "requester_contact": "+79000000000",
  "notes": "Нужна диагностика подшипника",
  "created_at": "2026-04-19T12:30:41Z",
  "updated_at": "2026-04-19T12:34:20Z",
  "completed_at": null
}
```

## 3. Enum-значения

### 3.1 `status`

- `new` - новая
- `in_progress` - в работе
- `waiting_parts` - ожидание запчастей
- `done` - выполнена
- `canceled` - отменена

### 3.2 `priority`

- `low` - низкий
- `medium` - средний
- `high` - высокий
- `critical` - критический

## 4. Реальные JSON-ручки проекта

### 4.1 Оборудование

#### `GET /api/v1/equipment/`

Назначение: получить список оборудования для фильтров и форм.

Query-параметры:

- `search` (optional, string) - поиск по `name` и `inventory_number`

`200 OK`:

```json
{
  "results": [
    {
      "id": 12,
      "inventory_number": "INV-100",
      "name": "Токарный станок",
      "model_name": "TS-500",
      "location": "Цех 2"
    }
  ],
  "count": 1
}
```

На текущем этапе API отдает справочник оборудования только на чтение. Этого достаточно для фильтров фронта и формы создания заявок.

### 4.2 Заявки на ремонт

#### `GET /api/v1/repair-requests/`

Назначение: список заявок с фильтрацией.

Query-параметры:

- `search` (optional, string) - поиск по `title`, `description`, `requester_name`, `assigned_to`, `notes`, `equipment.name`, `equipment.inventory_number`
- `status` (optional, enum)
- `priority` (optional, enum)
- `equipment` (optional, int equipment_id)
- `page` (optional, int)
- `page_size` (optional, int, default 10)

`200 OK`:

```json
{
  "count": 1,
  "next": null,
  "previous": null,
  "results": [
    {
      "id": "45",
      "title": "Шум в моторе",
      "description": "Посторонний звук после запуска",
      "equipment_name": "Токарный станок",
      "equipment_serial": "INV-100",
      "status": "new",
      "priority": "high",
      "assigned_to": "Иван Кузнецов",
      "requester_name": "Алексей Смирнов",
      "requester_contact": "+79000000000",
      "notes": "Нужна диагностика подшипника",
      "created_at": "2026-04-19T12:30:41Z",
      "updated_at": "2026-04-19T12:34:20Z",
      "completed_at": null
    }
  ]
}
```

#### `POST /api/v1/repair-requests/`

Назначение: создать заявку.

Body:

```json
{
  "equipment_name": "Токарный станок",
  "equipment_serial": "INV-100",
  "title": "Шум в моторе",
  "description": "Посторонний звук после запуска",
  "requester_name": "Алексей Смирнов",
  "requester_contact": "+79000000000",
  "assigned_to": "Иван Кузнецов",
  "notes": "Нужна диагностика подшипника",
  "status": "new",
  "priority": "high",
  "planned_date": "2026-05-01"
}
```

Также можно передавать `equipment_id`, если оборудование уже существует.

`201 Created` -> объект `repair_request`.

#### `GET /api/v1/repair-requests/{id}/`

Назначение: получить детали одной заявки.

`200 OK` -> объект `repair_request`.

#### `PATCH /api/v1/repair-requests/{id}/`

Назначение: частичное обновление заявки.

Body:

```json
{
  "status": "in_progress",
  "planned_date": "2026-05-03",
  "assigned_to": "Петр Иванов"
}
```

`200 OK` -> обновленный объект `repair_request`.

#### `PUT /api/v1/repair-requests/{id}/`

Назначение: полное обновление заявки.

`200 OK` -> обновленный объект `repair_request`.

#### `DELETE /api/v1/repair-requests/{id}/`

Назначение: удалить заявку.

`204 No Content`.

#### `GET /api/v1/repair-requests/stats/`

Назначение: получить счетчики для дашборда.

`200 OK`:

```json
{
  "total": 15,
  "new": 4,
  "in_progress": 5,
  "waiting_parts": 2,
  "done": 3,
  "canceled": 1,
  "critical": 2,
  "high": 4,
  "medium": 6,
  "low": 3
}
```

## 5. Контракт ошибок

Общий формат:

```json
{
  "error": {
    "code": "validation_error",
    "message": "Ошибка валидации",
    "details": {
      "title": ["Обязательное поле."],
      "equipment_name": ["Укажите equipment_name и equipment_serial либо equipment_id."]
    }
  }
}
```

Типовые статусы:

- `400 Bad Request` - ошибка валидации и формата данных
- `404 Not Found` - объект не найден
- `409 Conflict` - конфликт состояния
- `500 Internal Server Error` - непредвиденная ошибка

## 6. Текущие SSR-роуты (уже работают)

Эти маршруты отдают HTML и подходят для серверного рендеринга:

- `GET /` - список заявок
- `GET /requests/new/` - форма создания
- `POST /requests/new/` - создание заявки
- `GET /requests/{id}/` - страница деталей
- `GET /requests/{id}/edit/` - форма редактирования
- `POST /requests/{id}/edit/` - обновление
- `GET /requests/{id}/delete/` - подтверждение удаления
- `POST /requests/{id}/delete/` - удаление

## 7. Требования к фронту

- Все даты отправлять в формате `YYYY-MM-DD`.
- Для статусов и приоритетов использовать только enum-значения из раздела 3.
- После `POST`, `PATCH`, `PUT` обновлять локальный список заявок и счетчики по статусам.
- Для списка заявок сохранять фильтры в URL query, чтобы поддерживать глубокие ссылки.
