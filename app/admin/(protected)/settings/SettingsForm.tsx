"use client";

import { GripVertical } from "lucide-react";
import { startTransition, useActionState, useState, type PointerEvent } from "react";
import { homeSectionLabels, type HomeSection } from "@/lib/entities/homeSections";

type Feedback = { message: string; error: boolean };

export default function SettingsForm({
  initialSections,
  saveSettings,
}: {
  initialSections: HomeSection[];
  saveSettings: (previous: Feedback, data: FormData) => Promise<Feedback>;
}) {
  const [sections, setSections] = useState(initialSections);
  const [feedback, submit, pending] = useActionState(saveSettings, { message: "", error: false });
  const [edited, setEdited] = useState(false);
  const [drag, setDrag] = useState<{ from: number; over: number | null } | null>(null);

  function move(from: number, to: number) {
    if (from === to) return;
    setSections((current) => {
      const next = [...current];
      const [section] = next.splice(from, 1);
      next.splice(to, 0, section);
      return next;
    });
    setEdited(true);
  }

  function dropTarget(event: PointerEvent<HTMLButtonElement>) {
    const row = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest("[data-section-index]");
    return row ? Number(row.getAttribute("data-section-index")) : null;
  }

  return (
    <form
      onSubmit={(event) => {
        // Dispatch manually so React does not reset checkboxes to their initial values.
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        setEdited(false);
        startTransition(() => submit(data));
      }}
      className="admin-form"
    >
      <fieldset disabled={pending}>
        <legend className="label">Разделы главной страницы</legend>
        <p id="section-order-hint" className="admin-settings-hint">
          Можно изменить очередность разделов. Перетащите блок за ручку слева
        </p>
        <p className="admin-settings-hint">
          Выключенные разделы исчезнут с главной, а их страницы станут недоступны по прямым ссылкам.
        </p>
        <input type="hidden" name="sections" value={JSON.stringify(sections)} />
        <ol className="admin-list">
          {sections.map(({ id, enabled, showForm }, index) => {
            const label = homeSectionLabels[id];
            return (
              <li
                key={id}
                className="admin-list-item flex-wrap gap-2"
                data-section-index={index}
                data-dragging={drag?.from === index || undefined}
                data-drop-position={
                  drag?.over === index && drag.from !== index
                    ? drag.from < index
                      ? "after"
                      : "before"
                    : undefined
                }
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="admin-section-grip"
                    title="Перетащить блок"
                    aria-label={`Переместить «${label}», позиция ${index + 1} из ${sections.length}`}
                    aria-describedby="section-order-hint"
                    onKeyDown={(event) => {
                      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
                      event.preventDefault();
                      const to = index + (event.key === "ArrowUp" ? -1 : 1);
                      if (to >= 0 && to < sections.length) move(index, to);
                    }}
                    onPointerDown={(event) => {
                      if (pending || !event.isPrimary || event.button !== 0) return;
                      event.currentTarget.setPointerCapture(event.pointerId);
                      setDrag({ from: index, over: null });
                    }}
                    onPointerMove={(event) => {
                      if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
                      const over = dropTarget(event);
                      setDrag({ from: index, over });
                    }}
                    onPointerUp={(event) => {
                      if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
                      const to = dropTarget(event);
                      if (to !== null && !pending) move(index, to);
                      setDrag(null);
                    }}
                    onLostPointerCapture={() => setDrag(null)}
                  >
                    <GripVertical size={18} aria-hidden="true" />
                  </button>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      className="admin-section-checkbox"
                      checked={enabled}
                      onChange={(event) => {
                        const checked = event.currentTarget.checked;
                        setSections((current) =>
                          current.map((section) =>
                            section.id === id ? { ...section, enabled: checked } : section,
                          ),
                        );
                        setEdited(true);
                      }}
                    />
                    {label}
                  </label>
                </div>
                {id === "contacts" && (
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      className="admin-section-checkbox"
                      disabled={!enabled}
                      checked={showForm ?? false}
                      onChange={(event) => {
                        const checked = event.currentTarget.checked;
                        setSections((current) =>
                          current.map((section) =>
                            section.id === id ? { ...section, showForm: checked } : section,
                          ),
                        );
                        setEdited(true);
                      }}
                    />
                    Показывать форму в контактах
                  </label>
                )}
              </li>
            );
          })}
        </ol>
        <button type="submit" className="btn-solid admin-settings-save">
          {pending ? "Сохранение…" : "Сохранить"}
        </button>
      </fieldset>
      <p role="status" className={feedback.error ? "admin-error" : undefined}>
        {!edited && !pending && feedback.message}
      </p>
    </form>
  );
}
