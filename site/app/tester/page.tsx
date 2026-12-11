import Tester from "../../components/Tester";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "MCP tester",
  description:
    "Review a pasted tools list or plugin manifest, inspect a public HTTPS MCP server, or check a skill or repository on public GitHub.",
};

export default function TesterPage() {
  return <main id="main" tabIndex={-1}><Tester /></main>;
}
