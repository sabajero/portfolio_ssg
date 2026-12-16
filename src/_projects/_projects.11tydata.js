export default {
  layout: "project.njk",
  eleventyComputed: {
    eleventyExcludeFromCollections: (data) => data.status === "draft",
    permalink: (data) => {
      if (data.status === "draft") return false;
      const base = data.slug || data.title || data.page.fileSlug;
      const slug = String(base)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      return `/works/${slug}/`;
    },
  },
};
