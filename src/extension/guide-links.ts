/** A link in the toolbar popup's list of guides. */
export interface GuideLink {
  /** Heading the link is listed under. Links with the same heading are listed together. */
  section: string;
  title: string;
  description: string;
  url: string;
}

/** Guides every build lists. */
export const PUBLIC_GUIDE_LINKS: readonly GuideLink[] = [
  {
    section: "Endless",
    title: "The Great Endless Guide",
    description: "Community guide by Tempest",
    url: "https://docs.google.com/document/d/1SdRwHLR5G5H_ZLHlB9W5ZsOe6Zoe4zDxTiVyOTXcfVk/edit",
  },
  {
    section: "Endless",
    title: "Updated Endless Grinding Guide",
    description: "Community grinding guide",
    url: "https://docs.google.com/document/d/1vAgiz1xfT3Ul-ZEmP7B4saDt_kX-_mnAIe3pu8kv-rk/edit",
  },
];

/**
 * Reads a list of guide links, such as the personal links file, and rejects anything that is not
 * a complete link to an `https` page.
 */
export function parseGuideLinks(value: unknown, sourceName: string): GuideLink[] {
  if (!Array.isArray(value)) {
    throw new Error(`${sourceName} must hold an array of links`);
  }
  return value.map((entry: unknown, entryIndex) => {
    const fields = typeof entry === "object" && entry !== null ? (entry as Record<string, unknown>) : {};
    const { section, title, description, url } = fields;
    if (
      typeof section !== "string"
      || typeof title !== "string"
      || typeof description !== "string"
      || typeof url !== "string"
    ) {
      throw new Error(`${sourceName}, link ${entryIndex + 1}: needs a section, title, description and url`);
    }
    if (new URL(url).protocol !== "https:") {
      throw new Error(`${sourceName}, link ${entryIndex + 1}: the url must start with https://`);
    }
    return { section, title, description, url };
  });
}

/** Groups links under their section headings, in the order each heading first appears. */
export function groupGuideLinks(links: readonly GuideLink[]): Map<string, GuideLink[]> {
  const linksBySection = new Map<string, GuideLink[]>();
  for (const link of links) {
    const sectionLinks = linksBySection.get(link.section);
    if (sectionLinks) {
      sectionLinks.push(link);
    } else {
      linksBySection.set(link.section, [link]);
    }
  }
  return linksBySection;
}
