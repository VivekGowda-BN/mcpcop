import "./globals.css";
import Navbar from "../components/Navbar";
import { Footer } from "../components/Sections";

export const metadata = {
  title: {
    default: "MCPcop — static review for agent tools",
    template: "%s · MCPcop",
  },
  icons: { icon: "/mcpcop-logo.png", apple: "/mcpcop-logo.png" },
  description:
    "Inspect a public repository, MCP endpoint, or skill file before you connect it to an agent.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
