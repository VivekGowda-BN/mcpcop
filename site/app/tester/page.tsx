import Tester from "../../components/Tester";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Inspect a repository, endpoint, or skill file",
  description:
    "Review a public GitHub repository, a public HTTPS MCP endpoint, or a local Markdown skill file. Static checks only.",
};

export default function TesterPage() {
  return (
    <main id="main" tabIndex={-1}>
      <Tester />
    </main>
  );
}
