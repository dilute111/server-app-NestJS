# AGENTS.md

## Этот проект

NestJS 12, ESM, Sequelize, PostgreSQL в одном контейнере Docker. Документация Nest новее, чем память модели: оглавление на https://docs.nestjs.com/llms.txt, глава — это её адрес плюс `.md`.

Официальные навыки Nest стоят в `.cursor/skills`. Их ставит и обновляет `npx @nestjs/skills add --agent cursor`. Если задача совпала с навыком, читай навык и следуй ему.

Пакеты Nest из списка ниже бери, когда задача до них дошла. Не ставь пакет из роадмапа заранее и не пиши свою библиотеку вместо штатной.

- Базы: [`@nestjs/sequelize`](https://docs.nestjs.com/data/sequelize.md) — это выбранный вариант. Остальные штатные интеграции: [`@nestjs/typeorm`](https://docs.nestjs.com/data/typeorm.md), [`@nestjs/drizzle`](https://docs.nestjs.com/data/drizzle.md), [`@nestjs/mongoose`](https://docs.nestjs.com/data/mongodb.md).
- Конфиг: [`@nestjs/config`](https://docs.nestjs.com/application/configuration.md).
- OpenAPI: [`@nestjs/swagger`](https://docs.nestjs.com/openapi/introduction.md). GraphQL: [`@nestjs/graphql`](https://docs.nestjs.com/graphql/quick-start.md). WebSockets: [`@nestjs/websockets`](https://docs.nestjs.com/websockets/gateways.md). Микросервисы: [`@nestjs/microservices`](https://docs.nestjs.com/microservices/basics.md).
- Вход: [`@nestjs/authentication`](https://docs.nestjs.com/security/authentication.md). Права: [`@nestjs/authorization`](https://docs.nestjs.com/security/authorization.md). Лимит запросов: [`@nestjs/throttler`](https://docs.nestjs.com/security/rate-limiting.md).
- Кэш: [`@nestjs/cache-manager`](https://docs.nestjs.com/data/caching.md). Проверки живости: [`@nestjs/terminus`](https://docs.nestjs.com/reliability/terminus.md). События внутри приложения: [`@nestjs/event-emitter`](https://docs.nestjs.com/application/events.md).
- Почта: [`@nestjs/mail`](https://docs.nestjs.com/application/mail.md). Файлы, включая S3: [`@nestjs/storage`](https://docs.nestjs.com/application/file-storage.md). Переводы: [`@nestjs/i18n`](https://docs.nestjs.com/application/i18n.md).
- Повторы и таймауты: [`@nestjs/resilience`](https://docs.nestjs.com/reliability/resilience.md). Ключи идемпотентности: [`@nestjs/idempotency`](https://docs.nestjs.com/reliability/idempotency.md). Исходящие события: [`@nestjs/outbox`](https://docs.nestjs.com/reliability/outbox.md). Вебхуки: [`@nestjs/webhooks`](https://docs.nestjs.com/http/webhooks.md).
- Очереди: [`@nestjs/bullmq`](https://docs.nestjs.com/application/queues.md). Расписание: [`@nestjs/schedule`](https://docs.nestjs.com/application/task-scheduling.md). Блокировки: [`@nestjs/locks`](https://docs.nestjs.com/reliability/locks.md). Долгие процессы: [`@nestjs/workflows`](https://docs.nestjs.com/reliability/workflows.md).
- Модели: [`@nestjs/ai`](https://docs.nestjs.com/ai/overview.md). MCP: [`@nestjs/mcp`](https://docs.nestjs.com/mcp/overview.md).

Проект на ESM. Импорты своих файлов заканчиваются на `.js`. `__dirname` нет, нужен `import.meta.dirname`. Тесты на Vitest: `vi.fn()`, не `jest.fn()`. Sequelize уже содержит свои типы, пакет `@types/sequelize` не ставить.

`src/main.ts` читает `PORT` до создания приложения и передаёт его в `app.listen`. Отдельной проверки, что порт задан, нет. Порт лежит в `.development.env` и `.production.env`, скрипты загружают нужный файл через `--env-file`. Подставлять `3000` самому нельзя.

## Как собрано приложение

`AppModule` только собирает приложение. Он подключает конфиг, `AuthenticationModule` и импортирует доменные модули `UsersModule`, `RolesModule` и `AuthModule`. Своих контроллеров и сервисов у него нет. Учебные `app.controller.ts`, `app.service.ts` и `src/app.controller.spec.ts` удалены.

Доменный модуль — одна папка. Его создают через Nest CLI: `nest g module`, затем `nest g controller` и `nest g service` с `--no-spec`. Контроллер до модуля не генерировать: CLI иначе пропишет его в `AppModule`.

Сейчас есть модуль `src/users`: `UsersModule`, `UsersController`, `UsersService`, модель `User` в `users.model.ts`, DTO `CreateUserDto`. Таблица называется `users`. Эндпоинты: `POST /users` создаёт пользователя, `GET /users` возвращает список. При создании пользователю выдаётся роль `USER`. `UsersModule` экспортирует `UsersService`.

Есть модуль `src/roles`: `RolesModule`, `RolesController`, `RolesService`, модель `Role` в `roles.model.ts`, связующая модель `UserRole` в `user-role.model.ts`. Таблицы называются `roles` и `user_roles`. Эндпоинты: `POST /roles` создаёт роль, `GET /roles/:value` возвращает роль по `value`. `RolesModule` экспортирует `RolesService`.

Есть модуль `src/auth`: `AuthModule`, `AuthController`, `AuthService`. `POST /auth/registration` хеширует пароль, создаёт пользователя и возвращает access token. `POST /auth/login` пока пустой.

`User` и `Role` связаны многие-ко-многим через `UserRole`. У роли поля `id`, уникальный `value` и необязательный `description`. У `UserRole` свой `id`, поля `userId` и `roleId`, уникальный индекс на пару `(userId, roleId)`, `timestamps: false`. Составной первичный ключ не использовать.

Модели регистрируются так:

```typescript
// UsersModule
SequelizeModule.forFeature([User, UserRole])

// RolesModule
SequelizeModule.forFeature([Role, UserRole])
```

`UserRole` регистрируется в обоих модулях. Модель, которая только упомянута в связи и нигде не попала в `forFeature`, `autoLoadModels` не подхватит.

Корневой `src/config/database.config.ts` только описывает подключение к PostgreSQL: хост, порт, пользователь, пароль, имя базы, `autoLoadModels: true`, `models: []`. Доменные модели он не импортирует.

`forFeature` и `autoLoadModels` работают вместе. `forFeature` регистрирует модель в модуле, чтобы её можно было внедрить в сервис. `autoLoadModels` подхватывает такие модели в корневой Sequelize.

Вход подключается через `@nestjs/authentication`. `AuthenticationModule.forRoot` стоит в `AppModule`: JWT берёт ключ из `process.env.PRIVATE_KEY!`, срок access token `24h`, refresh token выключен. Ключ лежит в `.development.env` и `.production.env`. Для HS256 ключ не короче 32 байт. `@nestjs/jwt` и `bcryptjs` не ставить. Проверка прав пока не подключена. `@nestjs/authorization` не ставить, пока об этом не попросили. Пока логин не выдаёт токен, текущие контроллеры помечены `@Public()`, иначе глобальный guard закроет все маршруты.

`synchronize` не писать. Пока `autoLoadModels: true` и флаг не задан, `@nestjs/sequelize` сам вызывает `sync()` при старте и создаёт недостающие таблицы. Если `autoLoadModels` выключить, этот автоматический `sync()` тоже пропадёт. Когда появятся миграции, явно поставить `synchronize: false`.

Подключение собирается так: `ConfigModule.forRoot` загружает `database.config.ts`, `SequelizeModule.forRootAsync(databaseConfig.asProvider())` отдаёт этот объект Sequelize. Отдельный клиент базы и обёртку вокруг Sequelize не писать.

Документация REST — `@nestjs/swagger`. Страница открывается на `/api/docs` и включается только когда `NODE_ENV` не `production`. Поля DTO и моделей в документ попадают через плагин в `nest-cli.json`. Плагин смотрит файлы с суффиксами `.dto.ts`, `.entity.ts` и `.model.ts`. Декораторы `@ApiProperty` на каждое поле не ставить, пока плагин видит этот файл.

## Окружение

Два файла в корне, оба в `.gitignore`:

- `.development.env`, в нём `NODE_ENV=development`
- `.production.env`, в нём `NODE_ENV=production`

Скрипты задают режим через `cross-env` и сразу указывают файл: `--env-file .development.env` или `--env-file=.production.env`. `ConfigModule` выбирает тот же файл по `NODE_ENV`: `` `.${process.env.NODE_ENV}.env` ``.

Переменная, которую `cross-env` уже поставил, из файла заново не перезаписывается. Поэтому режим в скрипте и в файле должен совпадать.

В `docker-compose.yml` нет `env_file`. Compose для подстановки `${POSTGRES_PORT}` и остальных переменных в самом файле по умолчанию читает `.env`. `env_file` у сервиса этого не заменяет: он только передаёт переменные внутрь контейнера. Локальный запуск контейнера обязателен так: `docker compose --env-file .development.env up -d`. Снаружи порт базы берётся из `POSTGRES_PORT` (сейчас 5433, потому что 5432 занят). Внутри контейнера порт 5432.

## Правила кода

- Лишние проверки, фолбэки и обёртки не вносить вместе с запрошенной задачей. Сначала предложить изменение и дождаться согласия; не вносить его без согласия. Саму запрошенную задачу делать сразу.
- Не писать ленивое создание клиента: `let client; function getClient() { if (client) return client; ... }`. Если нужен один экземпляр на процесс, его создают сразу на уровне модуля. Для этого проекта клиент базы — штатные `SequelizeModule.forRoot` и `forFeature`, не самодельная обёртка. Пример формы для другого ORM, Prisma в проекте нет: `const adapter = new PrismaPg({ connectionString }); export const prisma = new PrismaClient({ adapter });`.
- Не использовать `as` без необходимости. Если хватает обычного типа, дженерика или вывода, обходиться ими. Если без `as` никак, сначала спросить.
- Не усложнять простое чтение значения. Пример: ключ уже есть в `process.env`, а вокруг него появляются `ConfigService`, `forRootAsync`, `inject`, `useFactory` и лишний импорт. Так делать не надо: если значение можно взять напрямую, брать напрямую. Тот же принцип для любого похожего случая, не только для этого ключа.
- Не добавлять проверки редких случаев, если об этом не просили.
- Не оборачивать в `try/catch`, если ошибку уже обрабатывают выше или отсутствие записи закрыто предыдущим поиском.
- Не складывать лишние слои и цепочки middleware. Код читается сверху вниз. Если можно проще, делать проще.
- Комментарии в коде не писать, если не просили.
- Не менять файлы, которые к задаче не относятся.
- DTO, валидацию и тесты не добавлять, пока не попросили. Валидация, когда до неё дойдут, в Nest делается через Zod, Valibot, ArkType (`StandardSchemaValidationPipe` и `@Body({ schema })`) или через `class-validator` и `ValidationPipe`.
- `AGENTS.md` — живой документ. При изменении архитектуры, конфигурации или правил работы обновлять его.

## Наблюдение в проде

Observe пока не подключён. Не ставить его, пока об этом не попросили. Если подключим, ключи будут записываться в актуальный env-файл (`.development.env` или `.production.env`), а не в `.env`.
