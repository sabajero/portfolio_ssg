export default {
  layout: "post.njk",
  tags: ["blog"],
  eleventyComputed: {
    permalink: (data) => {
      if (data.status === "draft") return false;
      return `/blog/${data.page.fileSlug}/`;
    },
  },
};
