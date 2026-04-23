# Схемы взаимодействия для курсовой

Ниже схемы, которые можно вставлять в пояснительную записку и показывать на защите.
Формат диаграмм: Mermaid.

## 1. Общая архитектура взаимодействия

```mermaid
flowchart LR
    User[Пользователь] --> Front[Frontend UI]
    Front --> Api[RepairMaster API]
    Api --> Db[(SQLite/PostgreSQL)]
    Api --> Admin[Django Admin]
    Admin --> Db
```

В текущей реализации фронтенд — это React-приложение из папки `project`, а Django выступает как API и серверная часть. Для SSR-страниц также используются Django-шаблоны.

## 2. Жизненный цикл заявки на ремонт

```mermaid
stateDiagram-v2
    [*] --> New: Создание заявки
    New --> InProgress: Назначение в работу
    InProgress --> WaitingParts: Нет комплектующих
    WaitingParts --> InProgress: Комплектующие поступили
    InProgress --> Done: Ремонт завершен
    New --> Canceled: Отмена до начала работ
    InProgress --> Canceled: Отмена по согласованию
    Done --> [*]
    Canceled --> [*]
```

## 3. Последовательность CRUD + фильтрация

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as API
    participant D as Database

    U->>F: Открывает список заявок
    F->>A: GET /api/v1/repair-requests?status=new&page=1
    A->>D: SELECT с фильтрами
    D-->>A: Список заявок
    A-->>F: 200 + JSON list

    U->>F: Создает заявку
    F->>A: POST /api/v1/repair-requests
    A->>D: INSERT repair_request
    D-->>A: Новая запись
    A-->>F: 201 + JSON object

    U->>F: Меняет статус
    F->>A: PATCH /api/v1/repair-requests/{id}
    A->>D: UPDATE status
    D-->>A: Обновленная запись
    A-->>F: 200 + JSON object

    U->>F: Удаляет заявку
    F->>A: DELETE /api/v1/repair-requests/{id}
    A->>D: DELETE FROM repair_request
    D-->>A: OK
    A-->>F: 204 No Content
```

## 4. Схема авторизации (перспективное расширение)

```mermaid
sequenceDiagram
    participant F as Frontend
    participant A as API

    F->>A: POST /api/v1/auth/login (email, password)
    A-->>F: 200 + access_token + refresh_token
    F->>A: GET /api/v1/repair-requests (Authorization: Bearer access_token)
    A-->>F: 200 + JSON
    F->>A: POST /api/v1/auth/refresh (refresh_token)
    A-->>F: 200 + new_access_token
```

