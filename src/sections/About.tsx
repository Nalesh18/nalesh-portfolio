import { useState } from "react";
import { Box, ChevronDown } from "lucide-react";
import { personal } from "../data/personal";
import { Section } from "../components/ui/Section";
import { EngineeringCore } from "../components/core/EngineeringCore";

export function About() {
  const [showCore, setShowCore] = useState(false);

  return (
    <Section id="about" title="About me">
      <div className="about-copy">
        {personal.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
      <div className="core-disclosure">
        <button
          type="button"
          aria-expanded={showCore}
          aria-controls="engineering-core"
          onClick={() => setShowCore((open) => !open)}
        >
          <Box size={19} aria-hidden />
          Explore the 3D engineering core
          <ChevronDown size={18} aria-hidden />
        </button>
        <div id="engineering-core" hidden={!showCore}>
          {showCore && <EngineeringCore />}
        </div>
      </div>
    </Section>
  );
}
