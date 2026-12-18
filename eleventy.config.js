import fs from "node:fs";
import yaml from "js-yaml";

function getImageDims(filePath) {
  const fallback = { w: 800, h: 600, ar: 1.33 };
  if (!filePath || !fs.existsSync(filePath)) return fallback;
  try {
    const buf = fs.readFileSync(filePath);
    let w = 0;
    let h = 0;
    // PNG
    if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
      w = buf.readUInt32BE(16);
      h = buf.readUInt32BE(20);
    }
    // WebP
    else if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
      const chunk = buf.toString("ascii", 12, 16);
      if (chunk === "VP8X") {
        w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
        h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
      } else if (chunk === "VP8 ") {
        w = buf.readUInt16LE(26) & 0x3fff;
        h = buf.readUInt16LE(28) & 0x3fff;
      } else if (chunk === "VP8L") {
        const b = buf.readUInt32LE(21);
        w = (b & 0x3fff) + 1;
        h = ((b >> 14) & 0x3fff) + 1;
      }
    }
    // GIF
    else if (buf.toString("ascii", 0, 3) === "GIF") {
      w = buf.readUInt16LE(6);
      h = buf.readUInt16LE(8);
    }
    // JPEG
    else if (buf[0] === 0xff && buf[1] === 0xd8) {
      let i = 2;
      while (i < buf.length - 9) {
        if (buf[i] !== 0xff) {
          i++;
          continue;
        }
        const marker = buf[i + 1];
        if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
          i += 2;
          continue;
        }
        const len = buf.readUInt16BE(i + 2);
        if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
          h = buf.readUInt16BE(i + 5);
          w = buf.readUInt16BE(i + 7);
          break;
        }
        i += 2 + len;
      }
    }
    if (w > 0 && h > 0) {
      return { w, h, ar: Number((w / h).toFixed(4)) };
    }
  } catch {
    // Fallback below
  }
  return fallback;
}

function slugifyProject(str) {
  return String(str)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function (eleventyConfig) {
  // YAML data files
  eleventyConfig.addDataExtension("yaml,yml", (contents) => yaml.load(contents));

  // Copy static assets into _site/
  eleventyConfig.addPassthroughCopy("src/assets");

  // Helper: sort projects newest -> oldest, then featured_order, then alphabetically
  const sortProjects = (items) =>
    items
      .filter((item) => item.data.status !== "draft")
      .sort((a, b) => {
        const yearA = Number(a.data.year) || 0;
        const yearB = Number(b.data.year) || 0;
        if (yearA !== yearB) return yearB - yearA;
        const ordA = Number(a.data.featured_order) || 999;
        const ordB = Number(b.data.featured_order) || 999;
        if (ordA !== ordB) return ordA - ordB;
        return (a.data.title || "").localeCompare(b.data.title || "");
      });

  // Helper: case-insensitive category check
  const hasCategory = (item, name) =>
    Array.isArray(item.data.categories) &&
    item.data.categories.some((c) => String(c).toLowerCase() === name.toLowerCase());

  // All published projects (newest -> oldest)
  eleventyConfig.addCollection("projects", (collectionApi) => {
    return sortProjects(collectionApi.getFilteredByGlob("src/_projects/*.md"));
  });

  // Category collections for List View (/projects/)
  eleventyConfig.addCollection("exhibitionsProjects", (collectionApi) => {
    return sortProjects(
      collectionApi
        .getFilteredByGlob("src/_projects/*.md")
        .filter((item) => hasCategory(item, "exhibitions") || hasCategory(item, "exhibition"))
    );
  });

  eleventyConfig.addCollection("artProjects", (collectionApi) => {
    return sortProjects(
      collectionApi
        .getFilteredByGlob("src/_projects/*.md")
        .filter((item) => hasCategory(item, "art"))
    );
  });

  eleventyConfig.addCollection("designProjects", (collectionApi) => {
    return sortProjects(
      collectionApi
        .getFilteredByGlob("src/_projects/*.md")
        .filter((item) => hasCategory(item, "design"))
    );
  });

  eleventyConfig.addCollection("personalProjects", (collectionApi) => {
    return sortProjects(
      collectionApi
        .getFilteredByGlob("src/_projects/*.md")
        .filter((item) => hasCategory(item, "personal"))
    );
  });

  // Main showcased projects (featured: true, ordered by featured_order then year desc)
  eleventyConfig.addCollection("mainProjects", (collectionApi) => {
    return collectionApi
      .getFilteredByGlob("src/_projects/*.md")
      .filter((item) => item.data.status !== "draft" && item.data.featured === true)
      .sort((a, b) => {
        const ordA = Number(a.data.featured_order) || 999;
        const ordB = Number(b.data.featured_order) || 999;
        if (ordA !== ordB) return ordA - ordB;
        const yearA = Number(a.data.year) || 0;
        const yearB = Number(b.data.year) || 0;
        if (yearA !== yearB) return yearB - yearA;
        return (a.data.title || "").localeCompare(b.data.title || "");
      });
  });

  // Blog posts (newest -> oldest)
  eleventyConfig.addCollection("blog", (collectionApi) => {
    return collectionApi
      .getFilteredByGlob("src/blog/*.md")
      .filter((item) => item.data.status !== "draft")
      .sort((a, b) => b.date - a.date);
  });

  // Filters
  eleventyConfig.addFilter("isoDate", (dateObj) => {
    const d = new Date(dateObj);
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(
      d.getUTCDate()
    ).padStart(2, "0")}`;
  });

  eleventyConfig.addFilter("shortDesc", (str, maxLen = 78) => {
    if (!str) return "";
    // Strip markdown links [text](url) -> text
    const clean = String(str)
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/\s+/g, " ")
      .trim();
    if (clean.length <= maxLen) return clean;
    const cut = clean.slice(0, maxLen);
    return cut.slice(0, cut.lastIndexOf(" ")) + "…";
  });

  eleventyConfig.addFilter("mdLinks", (str) => {
    if (!str) return "";
    return String(str).replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>'
    );
  });

  // Pick a project's representative image: gallery_image -> cover_image -> images[0] -> first image in markdown
  const resolveProjectCover = (item) => {
    if (!item || !item.data) return null;
    if (item.data.gallery_image) return String(item.data.gallery_image).trim();
    if (item.data.cover_image) return String(item.data.cover_image).trim();
    if (Array.isArray(item.data.images)) {
      const first = item.data.images.find((img) => typeof img === "string" && img.trim());
      if (first) return first.trim();
    }
    if (item.inputPath && fs.existsSync(item.inputPath)) {
      const raw = fs.readFileSync(item.inputPath, "utf8").replace(/^---[\s\S]*?---/, "");
      const matches = [
        ...[...raw.matchAll(/!\[[^\]]*\]\((\/assets\/[^)]+)\)/g)].map((m) => m[1].trim()),
        ...[...raw.matchAll(/<img[^>]+src=["'](\/assets\/[^"']+)["']/gi)].map((m) => m[1].trim()),
      ];
      const staticImg = matches.find((src) => /\.(webp|jpe?g|png|avif)$/i.test(src));
      return staticImg || matches[0] || null;
    }
    return null;
  };

  eleventyConfig.addFilter("projectCover", resolveProjectCover);

  // Use lightweight pre-generated thumbnail in Gallery View if present, else fall back to full cover
  eleventyConfig.addFilter("projectGalleryImage", (item) => {
    if (!item || !item.data) return null;
    const base = item.data.slug || item.data.title || item.fileSlug;
    if (base) {
      const thumbRel = `/assets/images/thumbs/${slugifyProject(base)}.webp`;
      if (fs.existsSync(`src${thumbRel}`)) return thumbRel;
    }
    return resolveProjectCover(item);
  });

  // Natural dimensions & aspect ratio of an image inside src/assets (prevents layout shift)
  eleventyConfig.addFilter("imageDims", (src) => {
    if (!src) return { w: 800, h: 600, ar: 1.33 };
    const diskPath = "src" + decodeURI(String(src));
    return getImageDims(diskPath);
  });

  // Automatic lazy-loading & async decoding on all content images
  eleventyConfig.addTransform("lazyImages", (content, outputPath) => {
    if (outputPath && outputPath.endsWith(".html")) {
      return content.replace(/<img(?![^>]*\bloading=)/gi, '<img loading="lazy" decoding="async"');
    }
    return content;
  });

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      layouts: "_layouts",
      data: "_data",
    },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
