// Babel is only used by Jest (Vite has its own compiler).
// It turns modern JavaScript + JSX into code that Node can run in tests.
module.exports = {
  presets: [
    ["@babel/preset-env", { targets: { node: "current" } }],
    ["@babel/preset-react", { runtime: "automatic" }],
  ],
};
