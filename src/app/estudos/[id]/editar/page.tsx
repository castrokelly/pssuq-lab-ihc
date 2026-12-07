import { notFound, redirect } from "next/navigation";
import { requireResearcher } from "@/server/researcher-auth";
import { getStudy } from "@/server/studies";
import DraftForm from "../../draft-form";
import StudyNavigation from "../../study-navigation";

export const metadata = { title: "Editar rascunho · PSSUQ Lab" };

export default async function EditStudyPage({ params }: { params: Promise<{ id: string }> }) {
  const researcher = await requireResearcher();
  const { id } = await params;
  const study = await getStudy(researcher.id, id);
  if (!study) notFound();
  if (study.status !== "DRAFT") redirect(`/estudos/${study.id}`);

  return (
    <main className="study-page">
      <StudyNavigation researcherName={researcher.displayName} />
      <h1>Editar rascunho</h1>
      <p>Revise o roteiro do estudo e salve as alterações.</p>
      <DraftForm key={study.id + ":" + study.revision} draft={study} />
    </main>
  );
}
