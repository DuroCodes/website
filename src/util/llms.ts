import { readFile } from "node:fs/promises";
import path from "node:path";
import type { ImageMetadata } from "astro";
import type { CollectionEntry } from "astro:content";
import { PERSON, QUARTZ_URL, SITE_URL } from "../config";
import { experience, githubUser, pinnedRepos } from "../data/work";
import { getPublishedPosts } from "./posts";

export const pageUrl = (site: URL | undefined, pathname: string) => {
  const hasExtension = pathname.split("/").pop()?.includes(".");
  const normalized =
    pathname.endsWith("/") || hasExtension ? pathname : `${pathname}/`;

  return new URL(normalized, site ?? SITE_URL).href;
};

// markdown exports bypass the mdx renderer, so resolve local images here.
const blogImages = import.meta.glob<ImageMetadata>("../assets/blog/*", {
  eager: true,
  import: "default",
});

const markdownBody = (source: string) =>
  source
    .replace(/^import\s+.*from\s+["'][^"']+["'];?\s*$/gm, "")
    .replace(
      /<(PullRequest|Issue)\b([^>]*)\/>/g,
      (match, tag, attrs: string) => {
        const repo = attrs.match(/\brepo=["']([^"']+)["']/)?.[1];
        const number = attrs.match(/\bnumber=\{(\d+)\}/)?.[1];
        const segment = tag === "Issue" ? "issues" : "pull";
        return repo && number
          ? `[#${number}](https://github.com/${repo}/${segment}/${number})`
          : match;
      },
    )
    .replace(/<Tweet\b([^>]*)\/>/g, (match, attrs: string) => {
      const url = attrs.match(/\burl=["']([^"']+)["']/)?.[1];
      return url ? `[View post on X](${url})` : match;
    })
    .replace(/<kbd>([^<]+)<\/kbd>/g, "`$1`")
    .replace(
      /!\[([^\]]*)\]\(\.\.\/(\.\.\/assets\/blog\/[^)]+)\)/g,
      (match, alt, path) => {
        const image = blogImages[path];
        return image
          ? `![${alt}](${new URL(image.src, SITE_URL).href})`
          : match;
      },
    )
    .replace(/<br\s*\/?>/gi, "\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

export const postMarkdown = (
  post: CollectionEntry<"blog">,
  site: URL | undefined,
) => {
  const canonical = pageUrl(site, `/blog/${post.slug}`);

  return [
    "---",
    `title: ${JSON.stringify(post.data.title)}`,
    `description: ${JSON.stringify(post.data.description)}`,
    `published: ${post.data.pubDate}`,
    `canonical: ${JSON.stringify(canonical)}`,
    "---",
    "",
    markdownBody(post.body),
    "",
  ].join("\n");
};

const faqMarkdown = async () => {
  const raw = await readFile(
    path.join(process.cwd(), "src/pages/faq.md"),
    "utf8",
  );
  const body = raw.replace(/^---[\s\S]*?---\s*/, "");
  return markdownBody(body);
};

export const llmsTxt = async (site: URL | undefined) => {
  const posts = await getPublishedPosts();
  const home = pageUrl(site, "/");
  const postLinks = posts
    .map(
      (post) =>
        `- [${post.data.title}](${pageUrl(site, `/blog/${post.slug}.md`)}): ${post.data.description}`,
    )
    .join("\n");

  return `# David (Duro)

> Computer science student at East Tennessee State University and full-stack software engineer.

David publishes this site as Duro. He mainly works in TypeScript, Python, and Rust. Email him at ${PERSON.email}, or reach him on Discord as _duro.

## Pages

- [Home](${home}): Bio and contact details
- [Work](${pageUrl(site, "/work")}): Experience and projects
- [Blog](${pageUrl(site, "/blog")}): Writing on programming and tech
- [Resume](${pageUrl(site, "/resume.pdf")}): PDF resume (no phone number)
- [FAQ](${pageUrl(site, "/faq")}): Name, languages, and editor themes
- [RSS](${pageUrl(site, "/rss.xml")}): Blog feed
- [Sitemap](${pageUrl(site, "/sitemap-index.xml")}): Every HTML page

## Posts

${postLinks}

## Elsewhere

- [GitHub](${PERSON.github}): Source code
- [Discord](${PERSON.discord}): _duro
- [Last.fm](${PERSON.lastfm}): Listening history
- [Quartz](${QUARTZ_URL}): Notes

## Optional

- [Full site text](${pageUrl(site, "/llms-full.txt")}): Bio, experience, FAQ, and every post in one file
`;
};

export const llmsFullTxt = async (site: URL | undefined) => {
  const [posts, faq] = await Promise.all([getPublishedPosts(), faqMarkdown()]);

  const experienceText = experience
    .map(
      (role) =>
        `### ${role.title}, ${role.company}\n\n${role.dateRange}\n\n${role.summary}`,
    )
    .join("\n\n");

  const projectText = Object.entries(pinnedRepos)
    .map(
      ([repo, { description, language }]) =>
        `- [${repo}](https://github.com/${githubUser}/${repo}) (${language}): ${description}`,
    )
    .join("\n");

  const postText = posts
    .map((post) => {
      return [
        `### ${post.data.title}`,
        "",
        `Published: ${post.data.pubDate}`,
        `URL: ${pageUrl(site, `/blog/${post.slug}`)}`,
        "",
        post.data.description,
        "",
        markdownBody(post.body),
      ].join("\n");
    })
    .join("\n\n");

  return `# David (Duro)

> Computer science student at East Tennessee State University and full-stack software engineer.

David publishes this site as Duro. He mainly works in TypeScript, Python, and Rust.

- Email: ${PERSON.email}
- Discord: ${PERSON.discord}
- GitHub: ${PERSON.github}
- Resume: ${pageUrl(site, "/resume.pdf")}
- Last.fm: ${PERSON.lastfm}
- Notes: ${QUARTZ_URL}

## Home

I'm David (Duro online). I'm a computer science student at East Tennessee State University.

I enjoy working as a full-stack software engineer, working with TypeScript, Python, and Rust.

In my free time, I like to tinker, listen to music, and play video games (mostly Minecraft).

## Experience

${experienceText}

## Projects

Pinned repositories from GitHub:

${projectText}

## FAQ

${faq}

## Posts

${postText}
`;
};
