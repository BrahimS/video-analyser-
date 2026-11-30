import next from "eslint-config-next";

const config = [
  ...next,
  {
    ignores: [".next/**", "node_modules/**", "coverage/**", "data/**"],
  },
];

export default config;
