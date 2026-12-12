import Tester from "../../components/Tester";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "MCP tester",
  description:
    "Inspect a public GitHub repository, a public HTTPS MCP endpoint, or a local Markdown skill file.",
};

export default function TesterPage() {
  return <main id="main" tabIndex={-1}><Tester /></main>;
}
