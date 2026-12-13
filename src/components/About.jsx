import Section from "./Section";
import { languages } from "../data";

export default function About() {
  return (
    <Section id="about" num="01" title="About">
      <div className="glass-panel rounded-[32px] p-7 sm:p-9">
        <p className="text-ink-dim text-lg max-w-160 leading-[1.8]">
          I'm a <strong className="text-ink font-semibold">MERN stack developer</strong> in Vadodara. I build
          web products end to end — React on the front, Node.js and Express on the server, MongoDB for the data,
          and the deploy that puts it live. I spent six months at{" "}
          <b>Hyunix Technologies</b> doing exactly that on real projects, and I've taken client work live since.
        </p>
        <p className="text-ink-dim text-lg max-w-160 leading-[1.8] mt-4">
          I like small, readable code and interfaces that hold up on a phone as well as a desktop. I test what I
          build, keep it in Git, and take a feature from a rough idea to something a real user can click. When I hit
          a problem worth solving, I would rather build the solution than read about it.
        </p>
        <div className="flex flex-wrap gap-2.5 mt-7">
          {languages.map((l) => (
            <span key={l.name} className="font-mono text-sm text-ink-dim border border-line px-3 py-1.5 rounded-full">
              {l.name} — {l.level}
            </span>
          ))}
        </div>
      </div>
    </Section>
  );
}
