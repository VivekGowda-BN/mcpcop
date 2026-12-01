import Tester from "../../components/Tester";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "MCP tester",
  description: "Review a pasted tools list in your browser or inspect the definitions of a public HTTPS MCP server.",
};

export default function TesterPage() {
  return <main id="main"><Tester /></main>;
}
