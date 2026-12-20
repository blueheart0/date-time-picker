import type { Decorator, Preview } from "@storybook/react-vite";
import { addons } from "storybook/preview-api";
import "../src/styles/globals.css";
import "./preview.css";

const applyLocale = ({ globals }: { globals: Record<string, unknown> }) => {
  const locale = globals.locale === "ko" ? "ko" : "en";
  document.documentElement.dataset.locale = locale;
  document.documentElement.lang = locale;
};

const channel = addons.getChannel();
channel.on("setGlobals", applyLocale);
channel.on("updateGlobals", applyLocale);
channel.on(
  "globalsUpdated",
  ({ globals }: { globals: Record<string, unknown> }) => applyLocale({ globals })
);

type Scheme = "system" | "light" | "dark";

const withColorScheme: Decorator = (Story, context) => {
  const scheme = (context.globals.scheme ?? "system") as Scheme;
  const prefersDark =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = scheme === "dark" || (scheme === "system" && prefersDark);
  const root = document.documentElement;
  root.classList.toggle("dark", isDark);
  root.style.colorScheme = isDark ? "dark" : "light";

  applyLocale({ globals: context.globals });

  return (
    <div className="rounded-lg bg-background p-6 text-foreground">
      <Story />
    </div>
  );
};

const preview: Preview = {
  decorators: [withColorScheme],
  globalTypes: {
    locale: {
      description: "Language of guides, notes, and docs",
      toolbar: {
        title: "Language",
        icon: "globe",
        items: [
          { value: "en", title: "English" },
          { value: "ko", title: "한국어" }
        ],
        dynamicTitle: true
      }
    },
    scheme: {
      description: "Color scheme (sets .dark on <html> including Radix portals)",
      toolbar: {
        title: "Color scheme",
        icon: "contrast",
        items: [
          { value: "system", title: "System (OS)" },
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" }
        ],
        dynamicTitle: true
      }
    }
  },
  initialGlobals: {
    locale: "en",
    scheme: "system"
  },
  parameters: {
    layout: "padded",
    backgrounds: {
      disable: true
    },
    controls: {
      expanded: true,
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i
      }
    }
  }
};

export default preview;
