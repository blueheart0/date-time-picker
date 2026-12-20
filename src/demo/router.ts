export type Lang = "en" | "ko";
export type DocSlug = "api" | "theming" | "customizing" | "testing";

export type Route =
  | { page: "home"; lang: Lang }
  | { page: "doc"; lang: Lang; slug: DocSlug }
  | { page: "not-found"; lang: Lang };

export const BASE = import.meta.env.BASE_URL.endsWith("/")
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

export const REPO_URL = "https://github.com/blueheart0/date-time-picker";
export const NPM_URL =
  "https://www.npmjs.com/package/@blueheart0/date-time-picker";
export const STORYBOOK_URL = import.meta.env.DEV
  ? (import.meta.env.VITE_STORYBOOK_URL ?? "http://localhost:6006")
  : `${BASE}storybook/`;

export const DOC_SLUGS: readonly DocSlug[] = [
  "api",
  "theming",
  "customizing",
  "testing"
];

function stripBase(pathname: string): string {
  const normalizedBase = BASE === "./" ? "/" : BASE;
  if (normalizedBase !== "/" && pathname.startsWith(normalizedBase)) {
    return pathname.slice(normalizedBase.length);
  }
  return pathname.replace(/^\/+/, "");
}

export function parseRoute(pathname: string): Route {
  const clean = stripBase(pathname).replace(/\/+$/, "");
  if (clean === "" || clean === "index.html") {
    return { page: "home", lang: "en" };
  }

  const segments = clean.split("/").filter(Boolean);
  let lang: Lang = "en";
  if (segments[0] === "ko") {
    lang = "ko";
    segments.shift();
  }

  if (
    segments.length === 0 ||
    (segments.length === 1 && segments[0] === "index.html")
  ) {
    return { page: "home", lang };
  }

  if (segments[0] === "docs" && segments.length >= 2) {
    const candidate = segments[1] as DocSlug;
    if (DOC_SLUGS.includes(candidate)) {
      return { page: "doc", lang, slug: candidate };
    }
  }

  return { page: "not-found", lang };
}

export function routePath(route: Route): string {
  if (route.page === "doc") {
    return `docs/${route.slug}/`;
  }
  return "";
}

export function href(lang: Lang, path = ""): string {
  const cleanPath = path.replace(/^\/+/, "");
  const prefix = lang === "ko" ? "ko/" : "";
  return `${BASE}${prefix}${cleanPath}`;
}
