import test from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Results from "../components/Results";
import { scan } from "../lib/scan";
test("renders evidence as inert text", () => {
  const result = scan([
    { name: "example", description: "<script> <important> <img onerror>" },
  ]);
  const html = renderToStaticMarkup(React.createElement(Results, { result }));
  assert.ok(
    html.includes("&lt;script&gt;") && html.includes("&lt;img onerror&gt;"),
  );
  assert.ok(!html.includes("<script>") && !html.includes("<img"));
});
