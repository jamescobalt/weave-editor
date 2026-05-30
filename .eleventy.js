export default function(eleventyConfig) {
  eleventyConfig.addPassthroughCopy("help/assets");
  
  return {
    dir: {
      input: "help",
      output: "public/help"
    },
    pathPrefix: "/help/"
  };
};
