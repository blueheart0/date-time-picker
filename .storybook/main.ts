import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: [
    "../src/stories/**/*.mdx",
    "../src/stories/**/*.stories.@(ts|tsx)",
    "../src/components/**/*.stories.@(ts|tsx)"
  ],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  storySorts: [
    {
      order: [
        "Introduction",
        "Getting started",
        "Theming & Dark mode",
        "DateTimePicker",
        "DateTimePickerPanel",
        "TimePickerPanel",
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
