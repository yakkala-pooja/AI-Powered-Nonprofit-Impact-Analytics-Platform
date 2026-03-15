const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");

module.exports = (_, { mode }) => ({
  entry: "./src/main.tsx",
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: mode === "production" ? "[name].[contenthash].js" : "[name].js",
    publicPath: "/",
  },
  resolve: {
    extensions: [".ts", ".tsx", ".js", ".jsx"],
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: "ts-loader",
        exclude: /node_modules/,
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: "./index.html",
      inject: "body",
    }),
  ],
  devServer: {
    static: { directory: path.join(__dirname, "public") },
    port: 5173,
    hot: true,
    open: true,
  },
});
