import * as z from "zod/mini";
import { zodFetch } from "./zod-fetch";

const tweetIdPattern = /^https:\/\/x\.com\/[^/]+\/status\/(\d+)/;

const tweetPhoto = z.object({
  url: z.string(),
  width: z.number(),
  height: z.number(),
  altText: z.catch(z.optional(z.string()), undefined),
});

const tweetVideo = z.object({
  url: z.string(),
  thumbnail_url: z.string(),
  width: z.number(),
  height: z.number(),
  type: z.string(),
});

const tweetResponse = z.object({
  tweet: z.object({
    url: z.string(),
    text: z.string(),
    created_timestamp: z.number(),
    likes: z.catch(z.number(), 0),
    retweets: z.catch(z.number(), 0),
    author: z.object({
      name: z.string(),
      screen_name: z.string(),
      url: z.string(),
      avatar_url: z.catch(z.optional(z.nullable(z.string())), undefined),
    }),
    media: z.catch(
      z.optional(
        z.nullable(
          z.object({
            photos: z.catch(z.optional(z.array(tweetPhoto)), undefined),
            videos: z.catch(z.optional(z.array(tweetVideo)), undefined),
          }),
        ),
      ),
      undefined,
    ),
  }),
});

export const getTweet = async (url: string) => {
  const id = url.match(tweetIdPattern)?.[1];
  if (!id) return;

  const result = await zodFetch(
    tweetResponse,
    "Unable to load tweet",
    `https://api.fxtwitter.com/status/${id}`,
  );
  if (!result.ok) return;

  const { tweet } = result.value;

  return {
    url: tweet.url,
    text: tweet.text.trim(),
    date: new Date(tweet.created_timestamp * 1000),
    likes: tweet.likes,
    retweets: tweet.retweets,
    author: {
      name: tweet.author.name,
      handle: tweet.author.screen_name,
      url: tweet.author.url,
      avatar: tweet.author.avatar_url ?? undefined,
    },
    photos: tweet.media?.photos ?? [],
    videos: tweet.media?.videos ?? [],
  };
};
