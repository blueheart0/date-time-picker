import type { ReactNode } from "react";

export interface L {
  readonly en: ReactNode;
  readonly ko: ReactNode;
}

/** Inline bilingual text; visibility follows the Storybook toolbar `locale` global. */
export function Bi({ en, ko }: L) {
  return (
    <>
      <span lang="en" data-i18n="">
        {en}
      </span>
      <span lang="ko" data-i18n="">
        {ko}
      </span>
    </>
  );
}

/** English MDX block. Keep blank lines around Markdown content so MDX parses it properly. */
export const En = ({ children }: { readonly children?: ReactNode }) => (
  <div lang="en" data-i18n="">
    {children}
  </div>
);

/** Korean MDX block. */
export const Ko = ({ children }: { readonly children?: ReactNode }) => (
  <div lang="ko" data-i18n="">
    {children}
  </div>
);

/** Bilingual Markdown string for `parameters.docs.description` and `argTypes`. */
export const bi = (en: string, ko: string): string =>
  `<span lang="en" data-i18n>${en}</span><span lang="ko" data-i18n>${ko}</span>`;

/** Cross-page Storybook link that preserves the active `locale` global. */
export function Go({
  to,
  children
}: {
  readonly to: string;
  readonly children?: ReactNode;
}) {
  return (
    <a
      href={`./?path=/${to}`}
      target="_top"
      onClick={event => {
        if (document.documentElement.dataset.locale !== "ko") return;
        const link = event.currentTarget;
        link.href = `${link.getAttribute("href")}&globals=locale:ko`;
      }}
    >
      {children}
    </a>
  );
}
