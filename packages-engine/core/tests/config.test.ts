import { describe, expect, it } from "bun:test";
import { resolveConfig } from "@teacss/core";

describe("resolveConfig content", () => {
  it("keeps filesystem and inline content when pipeline extraction is disabled", async () => {
    const config = await resolveConfig({
      content: {
        pipeline: false,
        filesystem: ["src/**/*.{ts,tsx}"],
        inline: ["p:4"],
      },
    });

    expect(config.content).toEqual({
      pipeline: false,
      filesystem: ["src/**/*.{ts,tsx}"],
      inline: ["p:4"],
    });
  });

  it("merges filesystem and inline content across presets and user config even when pipeline is disabled", async () => {
    const config = await resolveConfig({
      presets: [
        {
          name: "preset-content",
          content: {
            pipeline: {
              include: [/\.tsx$/],
            },
            inline: ["preset-token"],
          },
        },
        {
          name: "preset-disable-pipeline",
          content: {
            pipeline: false,
            filesystem: ["preset/**/*"],
          },
        },
      ],
      content: {
        filesystem: ["src/**/*"],
        inline: ["user-token"],
      },
    });

    expect(config.content).toEqual({
      pipeline: false,
      filesystem: ["preset/**/*", "src/**/*"],
      inline: ["preset-token", "user-token"],
    });
  });
});
