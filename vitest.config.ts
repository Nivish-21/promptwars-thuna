import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// jsdom for React component tests; pure lib/*.test.ts run fine here too.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.test.{ts,tsx}"],
  },
});
