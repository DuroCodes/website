export const SITE_TITLE = "duro •";
export const SITE_DESCRIPTION = "full-stack software engineer";
export const SITE_URL = "https://www.durocodes.me";

export const QUARTZ_URL =
  process.env.PUBLIC_QUARTZ_URL ||
  import.meta.env.PUBLIC_QUARTZ_URL ||
  "https://quartz.durocodes.me/";

const github = "https://github.com/durocodes";
const discord = "https://discord.com/users/283312847478325251";
const lastfm = "https://www.last.fm/user/duroo_";

export const PERSON = {
  name: "David",
  alternateName: "Duro",
  jobTitle: "Full-stack software engineer",
  description:
    "Computer science student at East Tennessee State University and full-stack software engineer. Works mainly in TypeScript, Python, and Rust.",
  email: "david@durocodes.me",
  school: "East Tennessee State University",
  github,
  discord,
  lastfm,
  sameAs: [github, discord, lastfm, "https://quartz.durocodes.me/"],
  knowsAbout: ["TypeScript", "Python", "Rust", "Kotlin"],
};
