module.exports = {
  webpack: {
    configure: (webpackConfig, { env, paths }) => {
      // Reduce memory usage during build
      webpackConfig.optimization = {
        ...webpackConfig.optimization,
        splitChunks: {
          chunks: 'all',
          cacheGroups: {
            vendor: {
              test: /[\\/]node_modules[\\/]/,
              name: 'vendors',
              chunks: 'all',
            },
          },
        },
        usedExports: true,
        sideEffects: false,
      };

      // Reduce parallel compilation to save memory
      webpackConfig.parallelism = 1;

      // Disable expensive plugins in production
      if (env === 'production') {
        webpackConfig.devtool = false;
        
        // Reduce source map generation
        webpackConfig.plugins = webpackConfig.plugins.map(plugin => {
          if (plugin.constructor.name === 'SourceMapDevToolPlugin') {
            return null;
          }
          return plugin;
        }).filter(Boolean);
      }

      return webpackConfig;
    },
  },
  jest: {
    configure: {
      maxWorkers: 1, // Reduce parallel workers to save memory
    },
  },
};
