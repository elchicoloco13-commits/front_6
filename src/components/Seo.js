import { Helmet } from "react-helmet-async";

const SITE_NAME = "Astropersonality";
const DEFAULT_TITLE = "Astrology Meets Psychology";
const DEFAULT_DESCRIPTION =
  "Explore natal charts, personality psychology, zodiac elements, and compatibility through Astropersonality.";

function plainText(value) {
  return typeof value === "string"
    ? value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()
    : "";
}

export function getPostDescription(post) {
  const yoastDescription = plainText(post?.yoast_head_json?.description);
  if (yoastDescription) return yoastDescription;

  const content = plainText(post?.excerpt?.rendered || post?.content?.rendered);
  return content.length > 160 ? `${content.slice(0, 157).trimEnd()}...` : content;
}

export default function Seo({
  title,
  description,
  yoast,
  noindex = false,
  type = "website",
  titleTemplate,
}) {
  const yoastTitle = plainText(yoast?.title);
  const resolvedTitle =
    yoastTitle || plainText(title) || title || DEFAULT_TITLE;
  const resolvedDescription =
    plainText(yoast?.description) || description || DEFAULT_DESCRIPTION;
  const socialDescription =
    plainText(yoast?.og_description) || resolvedDescription;
  const image = Array.isArray(yoast?.og_image)
    ? yoast.og_image[0]?.url
    : undefined;
  const canonical =
    typeof window === "undefined"
      ? undefined
      : `${window.location.origin}${window.location.pathname}`;
  const resolvedTitleTemplate =
    titleTemplate || (yoastTitle ? "%s" : `%s | ${SITE_NAME}`);
  const metadataTitle = resolvedTitleTemplate.replace("%s", resolvedTitle);
  const socialTitle =
    plainText(yoast?.og_title) || (yoastTitle ? resolvedTitle : metadataTitle);
  const robots = noindex
    ? "noindex, nofollow"
    : [
        yoast?.robots?.index || "index",
        yoast?.robots?.follow || "follow",
      ].join(", ");

  return (
    <Helmet
      title={resolvedTitle}
      titleTemplate={resolvedTitleTemplate}
      prioritizeSeoTags
    >
      <meta
        name="description"
        content={resolvedDescription}
      />
      <meta name="robots" content={robots} />
      {canonical && <link rel="canonical" href={canonical} />}
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={socialTitle || metadataTitle} />
      <meta property="og:description" content={socialDescription} />
      {canonical && <meta property="og:url" content={canonical} />}
      {image && <meta property="og:image" content={image} />}
      <meta name="twitter:card" content={image ? "summary_large_image" : "summary"} />
      <meta
        name="twitter:title"
        content={plainText(yoast?.twitter_title) || socialTitle || metadataTitle}
      />
      <meta
        name="twitter:description"
        content={plainText(yoast?.twitter_description) || socialDescription}
      />
      {image && <meta name="twitter:image" content={image} />}
    </Helmet>
  );
}
