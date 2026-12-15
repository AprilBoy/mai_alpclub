# Архитектура сайта Альпклуба МАИ

Снимок текущего рабочего дерева. Сайт использует Next.js App Router. Серверные маршруты из `app/` читают SQLite через `lib/entities/server/` и передают данные через props виджетам и клиентским страницам. Публичные маршруты с данными используют `force-dynamic`, поэтому изменения из админки видны при новом запросе.

```mermaid
flowchart LR
    DB[(SQLite)] --> Readers["lib/entities/server"]
    Readers --> Routes["Публичные маршруты app/"]
    Routes --> Widgets["components/widgets"]
    Routes --> Pages["components/pages"]
    Pages --> Calendar["EventsCalendar"]
    Widgets --> Calendar
    Admin["Админка: CollectionForm"] --> API["API: /api/admin"]
    API --> DB
    API --> Media["public/images"]
    Config["lib/db/collections.ts"] --> Admin
    Config --> API
    Config --> Readers
```

| Маршрут                                          | Компоненты и данные                                                                                                                                                                    |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                              | `Header → Hero → News → EventsCalendar → Events → About → Team → Training → Stories → JoinBanner → Contacts → Footer`. Шесть контентных виджетов получают данные из серверных функций. |
| `/events`                                        | `EventsClient` получает список событий и записи календаря, показывает фильтры и переиспользует `EventsCalendar`.                                                                       |
| `/events/[id]`                                   | `EventDetailClient` получает `Event` и `EventDetail`. `getEvent` и `getEventDetail` читают одну строку таблицы `events` по ID.                                                         |
| `/news/[id]`                                     | `NewsDetailClient` получает новость и список новостей для блока других материалов.                                                                                                     |
| `/team/[id]`, `/trainings/[id]`, `/stories/[id]` | `TeamDetailClient`, `TrainingDetailClient`, `StoryDetailClient` получают соответствующую запись по ID.                                                                                 |

- Карточки главной ведут на детальные маршруты. Публичные страницы сами подключают `Header` и `Footer`. Корневой `app/layout.tsx` задаёт глобальные стили и шрифт.
- Новость может ссылаться на событие через `eventHref`. Админка строит варианты выбора из таблицы `events` через `lib/db/server/refOptions.ts` и сохраняет путь `/events/<id>`. У записи календаря своё текстовое поле `href`.
- `lib/entities/` содержит типы и общие функции представления. `lib/entities/server/` содержит серверные запросы. `lib/db/collections.ts` описывает коллекции и поля для админки и доступа к данным. `lib/db/serialize.ts` преобразует данные между SQLite и объектами приложения.
- `lib/db/client.ts` открывает SQLite через `better-sqlite3`, применяет `schema.sql` и подготавливает колонки. Путь задаёт `DATABASE_PATH`, по умолчанию `data/app.db`. Начальные данные находятся в `lib/db/seed-data/`, загрузка выполняется через `lib/db/seed.ts`.
- `/admin/login` обращается к `/api/admin/auth`. Защищённый layout и API проверяют сессию через `lib/admin/session.ts`. Страницы админки читают БД на сервере. `CollectionForm` и `DeleteButton` отправляют изменения в `/api/admin/[collection]` и `/api/admin/[collection]/[id]`. Поля изображений и галерей загружают файлы через `/api/admin/upload` в `public/images`.
