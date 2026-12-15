export const homeSectionLabels = {
  hero: "Первый экран",
  news: "Новости",
  calendar: "Календарь",
  events: "Мероприятия",
  about: "О клубе",
  team: "Команда",
  training: "Тренировки",
  stories: "Истории",
  join: "Вступить в клуб",
  contacts: "Контакты",
};

type HomeSectionId = keyof typeof homeSectionLabels;

export type HomeSection = { id: HomeSectionId; enabled: boolean; showForm?: boolean };

export const defaultHomeSections: HomeSection[] = (
  Object.keys(homeSectionLabels) as HomeSectionId[]
).map((id) => ({ id, enabled: true }));

export function parseHomeSections(value: unknown): HomeSection[] | null {
  if (typeof value !== "string") return null;
  try {
    const sections: unknown = JSON.parse(value);
    if (!Array.isArray(sections) || sections.length !== defaultHomeSections.length) return null;

    const remaining = new Set<string>(defaultHomeSections.map(({ id }) => id));
    const result: HomeSection[] = [];
    for (const section of sections) {
      if (!section || !remaining.delete(section.id) || typeof section.enabled !== "boolean")
        return null;
      const { id, enabled, showForm = false } = section;
      if (id === "contacts" && typeof showForm !== "boolean") return null;
      result.push(id === "contacts" ? { id, enabled, showForm } : { id, enabled });
    }
    return result;
  } catch {
    return null;
  }
}

// Calendar links can target other public sections, including /trainings/<id>.
export function isHiddenSectionLink(href: string | undefined, sections: HomeSection[]) {
  const match = href?.match(/^\/(events|team|news|trainings|stories)(?:[/?#]|$)/);
  if (!match) return false;
  const target = match[1] === "trainings" ? "training" : match[1];
  return !sections.some(({ id, enabled }) => id === target && enabled);
}
