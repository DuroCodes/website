import type { CollectionEntry } from "astro:content";
import { formatPostDate } from "../../util/dates";
import { renderOgImage } from "../../util/og";
import { getPostReadingTime, getPublishedPosts } from "../../util/posts";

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

  const png = await renderOgImage({
    title: post.data.title,
    subtitle: post.data.description,
    date: formatPostDate(post.data.pubDate),
    readingTime: await getPostReadingTime(post),
  });

  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
};
