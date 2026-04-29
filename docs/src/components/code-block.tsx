import { codeToTokens } from "shiki";
import { CopyButton } from "./copy-button";
import type { CSSProperties } from "react";

const vercelDarkTheme = {
  name: "vercel-dark",
  type: "dark" as const,
  colors: {
    "editor.background": "transparent",
    "editor.foreground": "#EDEDED",
  },
  settings: [
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: "#A1A1A1" },
    },
    {
      scope: ["string", "string.quoted", "string.template", "punctuation.definition.string"],
      settings: { foreground: "#00CA50" },
    },
    {
      scope: ["constant.numeric", "constant.language.boolean", "constant.language.null"],
      settings: { foreground: "#47A8FF" },
    },
    {
      scope: ["keyword", "storage.type", "storage.modifier"],
      settings: { foreground: "#FF4D8D" },
    },
    {
      scope: ["keyword.operator", "keyword.control"],
      settings: { foreground: "#FF4D8D" },
    },
    {
      scope: ["entity.name.function", "support.function", "meta.function-call"],
      settings: { foreground: "#C472FB" },
    },
    {
      scope: ["variable", "variable.other"],
      settings: { foreground: "#EDEDED" },
    },
    {
      scope: ["variable.parameter"],
      settings: { foreground: "#FF9300" },
    },
    {
      scope: ["entity.name.tag", "support.class.component", "entity.name.type"],
      settings: { foreground: "#FF4D8D" },
    },
    {
      scope: ["punctuation", "meta.brace", "meta.bracket"],
      settings: { foreground: "#EDEDED" },
    },
    {
      scope: [
        "support.type.property-name",
        "entity.name.tag.json",
        "meta.object-literal.key",
        "punctuation.support.type.property-name",
      ],
      settings: { foreground: "#FF4D8D" },
    },
    {
      scope: ["entity.other.attribute-name"],
      settings: { foreground: "#00CA50" },
    },
    {
      scope: ["support.type.primitive", "entity.name.type.primitive"],
      settings: { foreground: "#00CA50" },
    },
  ],
};

const vercelLightTheme = {
  name: "vercel-light",
  type: "light" as const,
  colors: {
    "editor.background": "transparent",
    "editor.foreground": "#171717",
  },
  settings: [
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: "#6B7280" },
    },
    {
      scope: ["string", "string.quoted", "string.template", "punctuation.definition.string"],
      settings: { foreground: "#067A6E" },
    },
    {
      scope: ["constant.numeric", "constant.language.boolean", "constant.language.null"],
      settings: { foreground: "#0070C0" },
    },
    {
      scope: ["keyword", "storage.type", "storage.modifier"],
      settings: { foreground: "#D6409F" },
    },
    {
      scope: ["keyword.operator", "keyword.control"],
      settings: { foreground: "#D6409F" },
    },
    {
      scope: ["entity.name.function", "support.function", "meta.function-call"],
      settings: { foreground: "#6E56CF" },
    },
    {
      scope: ["variable", "variable.other"],
      settings: { foreground: "#171717" },
    },
    {
      scope: ["variable.parameter"],
      settings: { foreground: "#B45309" },
    },
    {
      scope: ["entity.name.tag", "support.class.component", "entity.name.type"],
      settings: { foreground: "#D6409F" },
    },
    {
      scope: ["punctuation", "meta.brace", "meta.bracket"],
      settings: { foreground: "#6B7280" },
    },
    {
      scope: [
        "support.type.property-name",
        "entity.name.tag.json",
        "meta.object-literal.key",
        "punctuation.support.type.property-name",
      ],
      settings: { foreground: "#D6409F" },
    },
    {
      scope: ["entity.other.attribute-name"],
      settings: { foreground: "#067A6E" },
    },
    {
      scope: ["support.type.primitive", "entity.name.type.primitive"],
      settings: { foreground: "#067A6E" },
    },
  ],
};

const PLACEHOLDER_PREFIX = "\u200B\u200B";
const PLACEHOLDER_SUFFIX = "\u200B\u200B";
const RESTORE_REGEXP = new RegExp(
  `${PLACEHOLDER_PREFIX}([\\w|]+)${PLACEHOLDER_SUFFIX}`,
  "g",
);

function shieldPlaceholders(code: string): string {
  return code.replace(
    /<([\w|]+)>/g,
    `${PLACEHOLDER_PREFIX}$1${PLACEHOLDER_SUFFIX}`,
  );
}

function restorePlaceholders(content: string): string {
  return content.replace(RESTORE_REGEXP, "<$1>");
}

interface CodeBlockProps {
  code: string;
  lang?: string;
}

export async function CodeBlock({ code, lang = "bash" }: CodeBlockProps) {
  const trimmedCode = code.trim();
  const shielded = shieldPlaceholders(trimmedCode);
  const tokens = await codeToTokens(shielded, {
    lang,
    themes: {
      light: vercelLightTheme,
      dark: vercelDarkTheme,
    },
    defaultColor: false,
  });

  return (
    <div className="code-block relative group">
      <CopyButton code={trimmedCode} />
      <pre
        className="shiki"
        style={
          {
            "--shiki-light-bg": "transparent",
            "--shiki-dark-bg": "transparent",
          } as CSSProperties
        }
      >
        <code>
          {tokens.map((line, i) => (
            <span key={i} className="line">
              {line.map((token, j) => {
                const style: Record<string, string | undefined> = {};
                if (token.variants) {
                  for (const [theme, value] of Object.entries(token.variants)) {
                    if (value.color) style[`--shiki-${theme}`] = value.color;
                    if (value.fontStyle) {
                      if (value.fontStyle & 1) style.fontStyle = "italic";
                      if (value.fontStyle & 2) style.fontWeight = "bold";
                      if (value.fontStyle & 4) style.textDecoration = "underline";
                    }
                  }
                } else {
                  style["--shiki-light"] =
                    typeof token.color === "string"
                      ? token.color
                      : (token.color as any)?.light;
                  style["--shiki-dark"] = (token.color as any)?.dark;
                  if (token.fontStyle) {
                    if (token.fontStyle & 1) style.fontStyle = "italic";
                    if (token.fontStyle & 2) style.fontWeight = "bold";
                    if (token.fontStyle & 4) style.textDecoration = "underline";
                  }
                }

                return (
                  <span key={j} style={style as CSSProperties}>
                    {restorePlaceholders(token.content)}
                  </span>
                );
              })}
              {"\n"}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
