import { notFound } from "next/navigation";
import { collections } from "@/lib/db/collections";
import { getRefOptions } from "@/lib/db/server/refOptions";
import CollectionForm from "../CollectionForm";

export default async function NewRecordPage({
  params,
}: {
  params: Promise<{ collection: string }>;
}) {
  const { collection } = await params;
  const config = collections[collection];
  if (!config) notFound();

  return (
    <>
      <span className="label">{config.label}</span>
      <h1
        className="display"
        style={{ fontSize: 24, color: "var(--c-navy)", margin: "4px 0 24px" }}
      >
        Новая запись
      </h1>
      <CollectionForm config={config} mode="create" refOptions={getRefOptions(config)} />
    </>
  );
}
