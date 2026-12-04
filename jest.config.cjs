module.exports = {
  testEnvironment: "jsdom",
  testEnvironmentOptions: {
    customExportConditions: ["node", "node-addons"],
  },
  moduleFileExtensions: ["js", "mjs", "cjs", "json", "vue"],
  transform: {
    "^.+\\.vue$": "@vue/vue3-jest",
    "^.+\\.(js|mjs|cjs)$": "babel-jest",
  },
  transformIgnorePatterns: [
    "/node_modules/(?!(bootstrap-vue-next|d3|internmap|delaunator|robust-predicates)/)",
  ],
  moduleNameMapper: {
    "\\.(css|less|scss|sass)$": "<rootDir>/tests/unit/__mocks__/styleMock.cjs",
    "\\.(svg|png|jpg|jpeg|gif|webp)$": "<rootDir>/tests/unit/__mocks__/fileMock.cjs",
  },
  testMatch: ["<rootDir>/tests/unit/**/*.spec.js"],
  testPathIgnorePatterns: ["/node_modules/", "/tests/e2e/"],
};
