import Tester from "../../components/Tester";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "MCP tester",
  description:
    "Review a pasted tools list, inspect a public HTTPS MCP server, or explain the skills in a public GitHub repository.",
};

export default function TesterPage() {
  return <main id="main"><Tester /></main>;
}
