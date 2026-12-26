import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RichText } from "./rich-text";

describe("RichText", () => {
  it("renders nested inline tags without looping on shared regex state", () => {
    const html = renderToStaticMarkup(
      createElement(RichText, {
        text: "A <strong>noun</strong> names a person, and <strong>proper <em>nouns</em></strong> use capitals.",
      }),
    );

    expect(html).toContain("<strong>noun</strong>");
    expect(html).toContain("<strong>proper <em>nouns</em></strong>");
  });

  it("decodes entities and treats unknown tags as plain text", () => {
    const html = renderToStaticMarkup(
      createElement(RichText, {
        text: "&ldquo;student&rdquo; &amp; book <span>kept</span>",
      }),
    );

    expect(html).toContain("“student” &amp; book &lt;span&gt;kept&lt;/span&gt;");
  });
});
