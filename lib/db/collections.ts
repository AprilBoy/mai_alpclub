export type FieldKind =
  | "text"
  | "textarea"
  | "number"
  | "date"
  | "select"
  | "reference"
  | "json"
  | "string-list"
  | "richtext"
  | "image"
  | "image-list"
  | "gallery";

/** Kinds stored as a JSON TEXT column in the DB (array/object, serialized). */
export const isJsonFieldKind = (kind: FieldKind) =>
  kind === "json" || kind === "string-list" || kind === "image-list" || kind === "gallery";

export interface CollectionField {
  key: string;
  label: string;
  kind: FieldKind;
  options?: string[];
  optional?: boolean;
  /** for kind: "reference" — slug of the collection this field links to */
  refCollection?: string;
}

export interface CollectionConfig {
  slug: string;
  table: string;
  label: string;
  idKind: "integer" | "text";
  fields: CollectionField[];
}

const idField = (idKind: CollectionConfig["idKind"]): CollectionField => ({
  key: "id",
  label: "ID",
  kind: idKind === "integer" ? "number" : "text",
});

/** Which field to show as the human-readable label for a "reference" select. */
export function refLabelKey(config: CollectionConfig): string {
  return config.fields.find((f) => ["title", "name", "label"].includes(f.key))?.key ?? "id";
}

export const collections: Record<string, CollectionConfig> = {
  news: {
    slug: "news",
    table: "news",
    label: "Новости",
    idKind: "integer",
    fields: [
      idField("integer"),
      { key: "date", label: "Дата", kind: "date" },
      {
        key: "tag",
        label: "Тег",
        kind: "text",
        options: ["Сборы", "Соревнования", "Разряды", "Клуб"],
      },
      { key: "title", label: "Заголовок", kind: "text" },
      { key: "gallery", label: "Фото", kind: "image-list", optional: true },
      { key: "text", label: "Краткий текст", kind: "textarea" },
      { key: "content", label: "Текст новости", kind: "richtext" },
      {
        key: "eventHref",
        label: "Ссылка на событие",
        kind: "reference",
        refCollection: "events",
        optional: true,
      },
      { key: "eventLabel", label: "Подпись ссылки", kind: "text", optional: true },
    ],
  },
  events: {
    slug: "events",
    table: "events",
    label: "События",
    idKind: "integer",
    fields: [
      idField("integer"),
      { key: "title", label: "Заголовок", kind: "text" },
      { key: "subtitle", label: "Подзаголовок", kind: "text" },
      { key: "location", label: "Локация", kind: "text" },
      { key: "country", label: "Страна", kind: "text" },
      { key: "dates", label: "Даты", kind: "text" },
      { key: "month", label: "Месяц", kind: "text" },
      { key: "difficulty", label: "Сложность", kind: "text" },
      {
        key: "category",
        label: "Категория",
        kind: "select",
        options: ["Альпинизм", "Скалолазание", "Ледолазание", "Поход"],
      },
      { key: "image", label: "Изображение", kind: "image" },
      { key: "description", label: "Описание", kind: "textarea" },
      { key: "tags", label: "Теги", kind: "string-list" },
      { key: "fullDescription", label: "Полное описание", kind: "textarea" },
      { key: "duration", label: "Длительность", kind: "text" },
      { key: "distance", label: "Дистанция", kind: "text" },
      { key: "maxAlt", label: "Макс. высота", kind: "text" },
      { key: "plans", label: "План", kind: "string-list" },
      { key: "gear", label: "Снаряжение", kind: "string-list" },
      { key: "requirements", label: "Требования", kind: "textarea" },
      { key: "transport", label: "Транспорт", kind: "textarea" },
      { key: "accommodation", label: "Проживание", kind: "textarea" },
      { key: "gallery", label: "Галерея", kind: "image-list" },
    ],
  },
  calendar: {
    slug: "calendar",
    table: "calendar",
    label: "Календарь",
    idKind: "text",
    fields: [
      idField("text"),
      { key: "title", label: "Заголовок", kind: "text" },
      { key: "type", label: "Тип", kind: "select", options: ["сборы", "соревнования", "клуб"] },
      { key: "start", label: "Начало", kind: "date" },
      { key: "end", label: "Окончание", kind: "date", optional: true },
      { key: "href", label: "Ссылка", kind: "text", optional: true },
      { key: "note", label: "Примечание", kind: "text", optional: true },
    ],
  },
  team: {
    slug: "team",
    table: "team",
    label: "Команда",
    idKind: "integer",
    fields: [
      idField("integer"),
      { key: "name", label: "Имя", kind: "text" },
      { key: "role", label: "Роль", kind: "text" },
      { key: "grade", label: "Разряд/звание", kind: "text" },
      { key: "bio", label: "Краткая биография", kind: "textarea" },
      { key: "fullBio", label: "Полная биография", kind: "textarea" },
      { key: "image", label: "Изображение", kind: "image" },
      { key: "social", label: "Соцсеть", kind: "text" },
      { key: "email", label: "Email", kind: "text" },
      { key: "experience", label: "Опыт", kind: "text" },
      { key: "specialization", label: "Специализация", kind: "string-list" },
      {
        key: "achievements",
        label: "Достижения (JSON-массив {year,title,location})",
        kind: "json",
      },
      { key: "gallery", label: "Галерея", kind: "gallery" },
      { key: "teaches", label: "Преподаёт", kind: "string-list" },
    ],
  },
  trainings: {
    slug: "trainings",
    table: "trainings",
    label: "Тренировки",
    idKind: "integer",
    fields: [
      idField("integer"),
      { key: "slug", label: "Slug", kind: "text" },
      { key: "title", label: "Заголовок", kind: "text" },
      { key: "subtitle", label: "Подзаголовок", kind: "text" },
      { key: "label", label: "Метка", kind: "text" },
      { key: "day", label: "День", kind: "text" },
      { key: "time", label: "Время", kind: "text" },
      { key: "location", label: "Локация", kind: "text" },
      { key: "image", label: "Изображение", kind: "image" },
      { key: "description", label: "Описание", kind: "textarea" },
      { key: "fullDescription", label: "Полное описание", kind: "textarea" },
      { key: "level", label: "Уровень", kind: "text" },
      { key: "duration", label: "Длительность", kind: "text" },
      { key: "frequency", label: "Периодичность", kind: "text" },
      { key: "gear", label: "Снаряжение", kind: "string-list" },
      { key: "program", label: "Программа (JSON-массив {title,description})", kind: "json" },
      { key: "clubProvides", label: "Клуб предоставляет", kind: "string-list" },
    ],
  },
  stories: {
    slug: "stories",
    table: "stories",
    label: "Истории",
    idKind: "integer",
    fields: [
      idField("integer"),
      { key: "title", label: "Заголовок", kind: "text" },
      { key: "author", label: "Автор", kind: "text" },
      { key: "authorRole", label: "Роль автора", kind: "text" },
      { key: "date", label: "Дата", kind: "text" },
      { key: "readTime", label: "Время чтения", kind: "text" },
      { key: "tag", label: "Тег", kind: "text" },
      { key: "image", label: "Изображение", kind: "image" },
      { key: "excerpt", label: "Отрывок", kind: "textarea" },
      { key: "body", label: "Тело (JSON-массив {type,content,caption})", kind: "json" },
      { key: "gallery", label: "Галерея", kind: "gallery" },
    ],
  },
};

export const collectionList = Object.values(collections);
