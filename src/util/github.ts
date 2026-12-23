import * as z from "zod/mini";
import { githubUser } from "../data/work";
import { zodFetch } from "./zod-fetch";

const repository = z.object({
  name: z.string(),
  stargazers_count: z.int().check(z.nonnegative()),
});

export const loadRepoStats = async () => {
  const result = await zodFetch(
    z.array(z.unknown()),
    "Unable to load GitHub repositories",
    `https://api.github.com/users/${githubUser}/repos?per_page=100&type=owner`,
    { headers: { Accept: "application/vnd.github+json" } },
  );

  const stars = new Map<string, string>();
  if (!result.ok) return stars;

  for (const item of result.value) {
    const repo = repository.safeParse(item);
    if (!repo.success) continue;

    stars.set(repo.data.name, String(repo.data.stargazers_count));
  }

  return stars;
};
