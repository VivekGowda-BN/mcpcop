import {
  Hero,
  Problem,
  Recording,
  Commands,
  Checks,
  HowItWorks,
  Limits,
  Install,
  Compare,
  Faq,
} from "../components/Sections";
export const dynamic = "force-dynamic";
export default function Page() {
  return (
      <main id="main">
        <Hero />
        <Commands />
        <div className="review-notes"><Problem /><Checks /></div>
        <div className="review-notes"><HowItWorks /><Limits /></div>
        <Install />
        <Compare />
        <Recording />
        <Faq />
      </main>
  );
}
