import remarkGfm from "remark-gfm";
import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig & {
  mdxLoaderOptions?: (
    base: { mdxCompileOptions?: { remarkPlugins?: unknown[]; [key: string]: unknown }; [key: string]: unknown }
  ) => Record<string, unknown>;
} = {
  stories: [
    "../src/stories/**/*.mdx",
    "../src/stories/**/*.stories.@(ts|tsx)",
    "../src/components/**/*.stories.@(ts|tsx)"
  ],
  addons: [
    {
      name: "@storybook/addon-docs",
      options: {
        mdxPluginOptions: {
          mdxCompileOptions: {
            remarkPlugins: [remarkGfm]
          }
        }
      }
    },
    "@storybook/addon-a11y"
  ],
  mdxLoaderOptions: base => {
    const existing = base.mdxCompileOptions?.remarkPlugins ?? [];
    return {
      ...base,
      mdxCompileOptions: {
        ...base.mdxCompileOptions,
        remarkPlugins: existing.includes(remarkGfm)
          ? existing
          : [...existing, remarkGfm]
      }
    };
  },
  storySorts: [
    {
      order: [
        "Introduction",
        "Getting started",
        "DateTimePicker",
        "DateTimePickerPanel",
        "TimePickerPanel",
        "Theming",
        [
          "Overview",
          "Variables",
          "Dark mode",
          "Customizing styles",
          "Variable controls",
          "Theme presets",
          "Style recipes"
        ],
        "Playground"
      ]
    }
  ],
  framework: "@storybook/react-vite",
  core: { disableTelemetry: true },
  typescript: {
    reactDocgen: "react-docgen"
  },
  viteFinal: async (viteConfig, { configType }) => {
    if (configType === "PRODUCTION") {
      viteConfig.base = "./";
    }
    return viteConfig;
  }
};

export default config;
