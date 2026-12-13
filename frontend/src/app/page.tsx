import Checker from "@/components/Checker";
import LiveDemo from "@/components/LiveDemo";
import Reveal from "@/components/Reveal";
import { GithubLogo } from "@phosphor-icons/react/dist/ssr";

export default function Home() {
  return (
    <>
      <a className="skip" href="#check">Skip to the checker</a>
      <header className="top">
        <div className="wrap top-in">
          <a href="#" className="brand" aria-label="FoodMed Check home">
            <span className="brand-mark" aria-hidden />FoodMed Check
          </a>
          <nav aria-label="Sections">
            <a href="#check">Check</a>
            <a href="#known">Documented interactions</a>
            <a href="#how">How it works</a>
          </nav>
        </div>
      </header>

      <main className="wrap">
        <section className="hero">
          <div>
            <h1 aria-label="Does your food clash with your medicine?">
              {"Does your food clash with your medicine?".split(" ").map((w, i) => (
                <span key={i} aria-hidden className="word" style={{ "--i": i } as React.CSSProperties}>{w}{" "}</span>
              ))}
            </h1>
            <p className="lead">Choose a medicine and a food. We show if they interact, what can happen, and what to do.</p>
          </div>
          <LiveDemo />
        </section>

        <Checker />

        <Reveal><section id="how" className="section" aria-labelledby="how-title">
          <h2 id="how-title">How a result is decided</h2>
          <div className="how">
            <div>
              <h3>Documented pairs come first</h3>
              <p>If the pair is in our reference list of 61 interactions, you get its severity, the effects and the advice. This check runs in your browser, so it is instant.</p>
            </div>
            <div>
              <h3>Anything else gets a hint</h3>
              <p>A model trained on research papers estimates whether the two are discussed together. It is right about 64% of the time (ROC-AUC 0.69) and cannot judge severity.</p>
            </div>
            <div className="how-wide">
              <h3>What it cannot know</h3>
              <p>Your dose, your health conditions and your other medicines all change the answer. Treat every result as a reason to ask, not as a verdict.</p>
            </div>
          </div>
        </section></Reveal>
      </main>

      <footer className="foot">
        <div className="wrap foot-in">
          <p>General information for learning and research. Not a substitute for advice from a pharmacist or doctor.</p>
          <a href="https://github.com/saitej-1/foodmed-check" aria-label="Source code on GitHub"><GithubLogo size={18} weight="bold" aria-hidden /> Source code</a>
        </div>
      </footer>
    </>
  );
}
