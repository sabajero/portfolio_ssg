import yaml from "js-yaml";

export default function (eleventyConfig) {
  // YAML data files
  eleventyConfig.addDataExtension("yaml,yml", (contents) => yaml.load(contents));

  // Copy static assets into _site/
  eleventyConfig.addPassthroughCopy("src/assets");

  // Helper: sort projects newest -> oldest, then alphabetically
  const sortProjects = (items) =>
    items
      .filter((item) => item.data.status !== "draft")
      .sort((a, b) => {
        const yearA = Number(a.data.year) || 0;
        const yearB = Number(b.data.year) || 0;
        if (yearA !== yearB) return yearB - yearA;
        return (a.data.title || "").localeCompare(b.data.title || "");
      });

  // All published projects
  eleventyConfig.addCollection("projects", (collectionApi) => {
    return sortProjects(collectionApi.getFilteredByGlob("src/_projects/*.md"));
  });

  // Main showcased projects (featured: true)
  eleventyConfig.addCollection("mainProjects", (collectionApi) => {
    return sortProjects(
      collectionApi
        .getFilteredByGlob("src/_projects/*.md")
        .filter((item) => item.data.featured === true)
    );
  });

  // Other projects (all published projects not marked featured: true)
  eleventyConfig.addCollection("otherProjects", (collectionApi) => {
    return sortProjects(
      collectionApi
        .getFilteredByGlob("src/_projects/*.md")
        .filter((item) => item.data.featured !== true)
    );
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
