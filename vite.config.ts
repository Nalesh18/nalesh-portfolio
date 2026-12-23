import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { personal } from "./src/data/personal.ts";

const { name, role, heroIntro, contact } = personal;
const url = "https://nalesh-portfolio.vercel.app/";
const title = `${name} — ${role} Portfolio`;

export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "three-core", test: /three[\\/]build[\\/]three\.core\.js/ },
            { name: "webgl", test: /three[\\/]build[\\/]three\.module\.js/ },
          ],
        },
      },
    },
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "portfolio-metadata",
      transformIndexHtml() {
        const meta = {
          description: heroIntro,
          author: name,
          "og:type": "profile",
          "og:title": title,
          "og:description": heroIntro,
          "og:site_name": name,
          "og:url": url,
          "og:image": url + "social.jpg",
          "og:image:width": "1200",
          "og:image:height": "630",
          "og:image:alt": `${name}, ${role}, portfolio cover`,
          "og:locale": "en_IN",
          "twitter:card": "summary_large_image",
          "twitter:title": title,
          "twitter:description": heroIntro,
          "twitter:image": url + "social.jpg",
        };
        return [
          { tag: "title", children: title },
          { tag: "link", attrs: { rel: "canonical", href: url } },
          ...Object.entries(meta).map(([key, content]) => ({
            tag: "meta",
            attrs: { [key.startsWith("og:") ? "property" : "name"]: key, content },
          })),
          {
            tag: "script",
            attrs: { type: "application/ld+json" },
            children: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name,
              url,
              jobTitle: role,
              description: heroIntro,
              sameAs: [contact.github.url, contact.linkedin.url],
            }).replaceAll("<", "\\u003c"),
          },
        ].map((tag) => Object.assign(tag, { injectTo: "head" as const }));
      },
    },
  ],
});
