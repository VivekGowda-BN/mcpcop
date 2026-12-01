import {
  Hero,
  Explainer,
  Commands,
  Install,
  Compare,
  Recording,
  Faq,
} from "../components/Sections";
export const dynamic = "force-dynamic";
export default function Page() {
  return (
    <main id="main">
      <Hero />
      <Explainer />
      <Commands />
      <Install />
      <Compare />
      <Recording />
      <Faq />
    </main>
  );
}
