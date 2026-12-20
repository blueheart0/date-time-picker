import * as React from "react";
import { enUS, ko } from "date-fns/locale";

export interface L {
  readonly en: React.ReactNode;
  readonly ko: React.ReactNode;
}

/** Reactive hook tracking Storybook toolbar `locale` global (`data-locale` on <html>). */
export function useStoryLocale(): "en" | "ko" {
  const [locale, setLocale] = React.useState<"en" | "ko">(() => {
    if (typeof document === "undefined") {
      return "en";
    }
    return document.documentElement.dataset.locale === "ko" ? "ko" : "en";
  });

  React.useEffect(() => {
    const sync = () => {
      setLocale(
        document.documentElement.dataset.locale === "ko" ? "ko" : "en"
      );
    };
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-locale"]
    });
    return () => observer.disconnect();
  }, []);

  return locale;
}

export function useStoryDateFnsLocale() {
  const key = useStoryLocale();
  return key === "ko" ? ko : enUS;
}

/** Inline bilingual text; visibility follows the Storybook toolbar `locale` global. */
export function Bi({ en, ko: koNode }: L) {
  return (
    <>
      <span lang="en" data-i18n="">
        {en}
      </span>
      <span lang="ko" data-i18n="">
        {koNode}
      </span>
    </>
  );
}

/** English MDX block. Keep blank lines around Markdown content so MDX parses it properly. */
export const En = ({ children }: { readonly children?: React.ReactNode }) => (
  <div lang="en" data-i18n="">
    {children}
  </div>
);

/** Korean MDX block. */
export const Ko = ({ children }: { readonly children?: React.ReactNode }) => (
  <div lang="ko" data-i18n="">
    {children}
  </div>
);

/** Bilingual Markdown string for `parameters.docs.description` and `argTypes`. */
export const bi = (en: string, koText: string): string =>
  `<span lang="en" data-i18n>${en}</span><span lang="ko" data-i18n>${koText}</span>`;

/** Cross-page Storybook link that preserves the active `locale` global. */
export function Go({
  to,
  children
}: {
  readonly to: string;
  readonly children?: React.ReactNode;
}) {
  return (
    <a
      href={`./?path=/${to}`}
      target="_top"
      onClick={event => {
        if (document.documentElement.dataset.locale !== "ko") return;
        const link = event.currentTarget;
        const href = link.getAttribute("href") ?? "";
        if (!href.includes("globals=")) {
          link.href = `${href}&globals=locale:ko`;
        }
      }}
    >
      {children}
    </a>
  );
}
