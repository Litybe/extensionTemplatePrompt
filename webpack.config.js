const path = require('path');

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';

  return {
    entry: {
      homeWebview: './src/ui/react/entries/homeWebview.tsx',
      formWebview: './src/ui/react/entries/formWebview.tsx'
    },
    output: {
      path: path.resolve(__dirname, 'out', 'webviews'),
      filename: '[name].js',
      clean: true,
    },
    resolve: {
      extensions: ['.tsx', '.ts', '.js', '.jsx'],
      alias: {
        '@': path.resolve(__dirname, 'src'),
        '@components': path.resolve(__dirname, 'src/ui/react/components'),
        '@hooks': path.resolve(__dirname, 'src/ui/react/hooks'),
        '@utils': path.resolve(__dirname, 'src/ui/react/utils'),
        '@types': path.resolve(__dirname, 'src/core/types')
      }
    },
    module: {
      rules: [
        {
          test: /\.tsx?$/,
          use: 'ts-loader',
          exclude: /node_modules/,
        },
        {
          test: /\.css$/i,
          use: ['style-loader', 'css-loader'],
        },
      ],
    },
    devtool: isProduction ? false : 'source-map',
    mode: argv.mode || 'development',
    target: 'web',
  };
};