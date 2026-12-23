import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { RiseText } from "@/registry/opal/rise-text";

const html = (text: string) => renderToStaticMarkup(createElement(RiseText, { text }));

test("an English headline keeps its order on a right to left page", () => {
  const out = html("Softly animated");
  expect(out).toContain('<bdi dir="ltr">');
  expect(out.match(/<span dir="ltr"/g)).toHaveLength(2);
});

test("English words inside Arabic stay in order", () => {
  const out = html("مرحبا في Opal UI");
  expect(out).toContain('<bdi dir="rtl">');
  expect(out.match(/<span dir="ltr"/g)).toHaveLength(2);
  expect(out.match(/‎/g)).toHaveLength(4);
});
