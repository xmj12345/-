import { defineConfig } from "umi";
import routes from "./routes";
import defaultSetting from "./defaultSetting";

export default defineConfig({
  title: defaultSetting?.title,
  base: defaultSetting?.basePath,
  publicPath: defaultSetting?.basePath,
  outputPath: "./dist" + defaultSetting?.basePath,
  favicons: defaultSetting?.favicons,
  routes,
  npmClient: "pnpm",
  plugins: ["@umijs/plugins/dist/model"],
  model: {},
  history: {
    type: "browser",
  },
  hash: true,
  exportStatic: {},
  mako:{},
  proxy: {
    "/api": {
      target: defaultSetting?.gateway,
      changeOrigin: true,
      pathRewrite: { "^/api": "" },
    },
  },
});
