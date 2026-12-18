import getReadingtime from "reading-time";
import type { CollectionEntry } from "astro:content";
import { formatPostDate } from "../../util/dates";
import { renderOgImage } from "../../util/og";
import { getPublishedPosts } from "../../util/posts";

export const getStaticPaths = async () => {
  const posts = await getPublishedPosts();

  return posts.map((post) => ({
    params: { slug: post.slug },
    props: { post },
  }));
};

export const GET = async ({
  props,
}: {
  props: { post: CollectionEntry<"blog"> };
}) => {
  const { post } = props;
  const date = formatPostDate(post.data.pubDate);
  const readingTime = getReadingtime(post.body).text;
  const png = await renderOgImage({
    title: post.data.title,
    subtitle: post.data.description,
    meta: [date, readingTime],
  });

  return new Response(png, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};
