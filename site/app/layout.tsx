import "./globals.css";
import { Footer, Navbar } from "../components/Sections";

export const metadata = {
  title: { default: "MCPcop — The MCP tool review", template: "%s · MCPcop" },
  icons: { icon: "/mcpcop-logo.png", apple: "/mcpcop-logo.png" },
  description: "Inspect MCP definitions, choose tools for a task and estimate their context cost.",
};
export default function Layout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>
    <a href="#main" className="skip">Skip to content</a>
    <Navbar />
    {children}
    <Footer />
  </body></html>;
}
