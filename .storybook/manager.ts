import { addons } from "storybook/manager-api";

addons.register("locale", api => {
  const apply = () => {
    const locale = api.getGlobals().locale === "ko" ? "ko" : "en";
    document.documentElement.dataset.locale = locale;
    document.documentElement.lang = locale;
  };
  api.on("globalsUpdated", apply);
  api.on("setGlobals", apply);
  apply();
});
