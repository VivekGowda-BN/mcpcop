import {
  Hero,
  Explainer,
  Commands,
  Install,
  Faq,
} from "../components/Sections";
export const dynamic = "force-dynamic";
export default function Page() {
  return (
    <main id="main" tabIndex={-1}>
      <Hero />
      <Install />
      <Commands />
      <Explainer />
      <Faq />
    </main>
  );
}
