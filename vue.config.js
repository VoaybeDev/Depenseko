module.exports = {
  configureWebpack: {
    resolve: {
      // sql.js uses these modules only in its Node.js runtime.
      fallback: { fs: false, path: false, crypto: false },
    },
    module: {
      rules: [{ test: /sql-wasm\.wasm$/, type: 'asset/resource' }],
    },
  },
};
