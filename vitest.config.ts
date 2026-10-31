import { defineConfig } from "vitest/config";

// 순수 로직 테스트 전용. UI 플러그인이 필요 없어 vite.config.ts와 분리한다.
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
