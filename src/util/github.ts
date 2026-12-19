import * as z from "zod/mini";
import { githubUser } from "../data/work";
import { zodFetch } from "./zod-fetch";

const repository = z.object({
  name: z.string(),
  stargazers_count: z.int().check(z.nonnegative()),
});

export const loadRepoStats = async () => {
  const result = await zodFetch(
    z.array(z.catch(z.nullable(repository), null)),
    "Unable to load GitHub repositories",
    `https://api.github.com/users/${githubUser}/repos?per_page=100&type=owner`,
    { headers: { Accept: "application/vnd.github+json" } },
  );

  const stars = new Map<string, string>();
  if (!result.ok) return stars;

  for (const repo of result.value) {
    if (!repo) continue;

    stars.set(repo.name, String(repo.stargazers_count));
  }

  return stars;
};
