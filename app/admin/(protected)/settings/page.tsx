import { saveSettings } from "./actions";
import { getHomeSections } from "@/lib/entities/server/homeSections";
import SettingsForm from "./SettingsForm";

export default function SettingsPage() {
  return (
    <>
      <h1 className="display" style={{ fontSize: 24, color: "var(--c-navy)", marginBottom: 20 }}>
        Настройки сайта
      </h1>
      <SettingsForm saveSettings={saveSettings} initialSections={getHomeSections()} />
    </>
  );
}
