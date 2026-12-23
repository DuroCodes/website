import { getCollection, type CollectionEntry } from "astro:content";
import { parsePostDate } from "./dates";

export const getPublishedPosts = async () => {
  const posts = await getCollection("blog", ({ data }) => data.draft !== true);

  return posts.sort(
    (a, b) =>
      parsePostDate(b.data.pubDate).valueOf() -
      parsePostDate(a.data.pubDate).valueOf(),
  );
};

export const getPostReadingTime = async (post: CollectionEntry<"blog">) => {
  const { remarkPluginFrontmatter } = await post.render();
  const { readingTime } = remarkPluginFrontmatter;
  if (typeof readingTime !== "string") {
    throw new Error(`Missing reading time for ${post.slug}`);
  }

  return readingTime;
};
