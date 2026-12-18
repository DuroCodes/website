import { readFile } from "node:fs/promises";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import satori from "satori";

const loadAssets = async () => {
  const root = process.cwd();
  const [satoshi, hack, catPng] = await Promise.all([
    readFile(path.join(root, "src/assets/og/Satoshi-Variable.ttf")),
    readFile(path.join(root, "src/assets/og/hack-regular-subset.ttf")),
    readFile(path.join(root, "public/images/cat.png")),
  ]);

  return {
    satoshi,
    hack,
    catDataUri: `data:image/png;base64,${catPng.toString("base64")}`,
  };
};

let assetsPromise: ReturnType<typeof loadAssets> | undefined;
const getAssets = () => (assetsPromise ??= loadAssets());

interface OgOptions {
  title: string;
  subtitle?: string;
  meta?: string[];
  titleSize?: number;
}

export const renderOgImage = async ({
  title,
  subtitle,
  meta,
  titleSize,
}: OgOptions) => {
  const { satoshi, hack, catDataUri } = await getAssets();
  const resolvedTitleSize =
    titleSize ?? (title.length > 26 ? 54 : title.length > 16 ? 64 : 80);

  const svg = await satori(
    {
      type: "div",
      props: {
        style: {
          width: "1200px",
          height: "630px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxSizing: "border-box",
          padding: "64px 84px",
          backgroundColor: "#1a1521",
          backgroundImage:
            "radial-gradient(circle at 78% 50%, rgba(184, 146, 230, 0.16), transparent 46%), radial-gradient(circle at 16% 18%, rgba(158, 119, 207, 0.09), transparent 44%)",
          color: "#f0eaf5",
          fontFamily: "Satoshi",
        },
        children: [
          {
            type: "div",
            props: {
              style: {
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                width: "620px",
                gap: "18px",
              },
              children: [
                meta &&
                  meta.length > 0 && {
                    type: "div",
                    props: {
                      style: {
                        display: "flex",
                        alignItems: "center",
                        gap: "12px",
                        fontFamily: "Hack",
                        fontSize: "20px",
                        color: "#b892e6",
                      },
                      children: meta.flatMap((part, index) =>
                        index === 0
                          ? [{ type: "span", props: { children: part } }]
                          : [
                              {
                                type: "div",
                                props: {
                                  style: {
                                    width: "5px",
                                    height: "5px",
                                    borderRadius: "9999px",
                                    backgroundColor: "#b892e6",
                                  },
                                },
                              },
                              { type: "span", props: { children: part } },
                            ],
                      ),
                    },
                  },
                {
                  type: "div",
                  props: {
                    style: {
                      fontSize: `${resolvedTitleSize}px`,
                      fontWeight: 700,
                      lineHeight: 1.08,
                      letterSpacing: "-0.03em",
                      color: "#f0eaf5",
                    },
                    children: title,
                  },
                },
                subtitle && {
                  type: "div",
                  props: {
                    style: {
                      fontSize: "24px",
                      lineHeight: 1.4,
                      color: "#af9ac5",
                    },
                    children: subtitle,
                  },
                },
                {
                  type: "div",
                  props: {
                    style: {
                      display: "flex",
                      alignItems: "center",
                      alignSelf: "flex-start",
                      marginTop: "10px",
                      padding: "8px 16px",
                      borderRadius: "10px",
                      backgroundColor: "rgba(187, 143, 222, 0.14)",
                      border: "1px solid rgba(184, 146, 230, 0.25)",
                      fontFamily: "Hack",
                      fontSize: "19px",
                      color: "#b892e6",
                    },
                    children: "durocodes.me",
                  },
                },
              ].filter(Boolean),
            },
          },
          {
            type: "div",
            props: {
              style: {
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              },
              children: {
                type: "img",
                props: {
                  src: catDataUri,
                  width: 340,
                  height: 340,
                  style: {
                    width: "340px",
                    height: "340px",
                    borderRadius: "9999px",
                    boxShadow: "0 20px 60px rgba(0, 0, 0, 0.35)",
                  },
                },
              },
            },
          },
        ],
      },
    },
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Satoshi", data: satoshi, weight: 700, style: "normal" },
        { name: "Hack", data: hack, weight: 400, style: "normal" },
      ],
    },
  );

  return new Resvg(svg).render().asPng();
};
