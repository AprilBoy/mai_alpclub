"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/admin/session";
import { parseHomeSections } from "@/lib/entities/homeSections";
import { saveHomeSections } from "@/lib/entities/server/homeSections";

export async function saveSettings(
  _previous: { message: string; error: boolean },
  formData: FormData,
) {
  if (!(await getSession())) return { message: "Войдите в админку снова.", error: true };

  const sections = parseHomeSections(formData.get("sections"));
  if (!sections) return { message: "Список разделов некорректен. Обновите страницу.", error: true };

  try {
    saveHomeSections(sections);
  } catch (error) {
    console.error("Could not save home sections", error);
    return { message: "Не удалось сохранить настройки. Попробуйте ещё раз.", error: true };
  }

  revalidatePath("/", "layout");
  return { message: "Настройки сохранены.", error: false };
}
