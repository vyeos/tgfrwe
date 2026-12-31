import next from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

const config = [
  ...next,
  ...typescript,
  // The app pages' pictures are made ahead, and every page there is a document of its own.
  { files: ["app/(apps)/**", "components/apps/**"], rules: { "@next/next/no-img-element": "off", "@next/next/no-html-link-for-pages": "off" } },
  { ignores: [".next/**", "next-env.d.ts"] },
];

export default config;
