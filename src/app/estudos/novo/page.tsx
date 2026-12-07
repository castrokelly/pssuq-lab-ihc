import { requireResearcher } from "@/server/researcher-auth";
import StudyNavigation from "../study-navigation";
import DraftForm from "../draft-form";

export const metadata = { title: "Novo estudo · PSSUQ Lab" };

export default async function NewStudyPage() {
  const researcher = await requireResearcher();
  return (
    <main className="study-page">
      <StudyNavigation researcherName={researcher.displayName} />
      <h1>Novo estudo</h1>
      <p>Preencha todos os campos para salvar o rascunho. Depois de revisar o roteiro, você poderá abrir o estudo e gerar convites individuais.</p>
      <DraftForm />
    </main>
  );
}
