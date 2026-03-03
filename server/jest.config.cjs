module.exports = {
  preset: "ts-jest/presets/default-esm", // Bật chế độ ESM cho ts-jest
  testEnvironment: "node",
  moduleNameMapper: {
    "^(\\.{1,2}/.*)\\.js$": "$1",
  },
  transform: {
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        useESM: true, // Báo với ts-jest là dự án dùng ESM
      },
    ],
  },
};
