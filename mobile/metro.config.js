const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// The app uses the scoring, the rep rules and the figure of the website ("@/..." in tsconfig.json).
config.watchFolders = [...(config.watchFolders ?? []), path.resolve(__dirname, "../src")];

module.exports = config;
