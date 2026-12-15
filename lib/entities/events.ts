export type Category = "Все" | "Альпинизм" | "Скалолазание" | "Ледолазание" | "Поход";

export interface Event {
  id: number;
  title: string;
  subtitle: string;
  location: string;
  country: string;
  dates: string;
  month: string;
  difficulty: string;
  category: Exclude<Category, "Все">;
  image: string;
  gallery?: string[];
  description: string;
  tags: string[];
}

export const categories: Category[] = ["Все", "Альпинизм", "Скалолазание", "Ледолазание", "Поход"];

export const categoryColors: Record<string, string> = {
  Альпинизм: "#1b4579",
  Скалолазание: "#2d6fa0",
  Ледолазание: "#75b5d0",
  Поход: "#3d7ea6",
};
