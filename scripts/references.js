// Build from rendered customer-facing copy so the answers and comparison tables stay aligned.
const text = node => node.textContent.trim().replace(/\s+/g, " ");
const select = (node, selector) => Array.from(node.querySelectorAll(selector));
const bullet = (label, url) => "- [" + label + "](" + url + ")";

function tableMarkdown(table) {
  const rows = select(table, "tr").map(row =>
    Array.from(row.cells, cell => text(cell).replaceAll("|", "\\|")));
  rows.splice(1, 0, rows[0].map(() => "---"));
  return rows.map(row => "| " + row.join(" | ") + " |").join("\n");
}

module.exports = function references(documents, business, origin) {
  const productPath = "/maxx-zip-exterior-roller-shades";
  const product = documents.get(productPath);
  const services = documents.get("/services");
  const directory = [...documents].filter(([url]) => !url.includes("/", 1))
    .map(([url, doc]) => bullet(doc.title.split(" | ")[0], origin + url));
  const address = business.address;
  const profile = [
    "# " + business.name,
    "> " + business.description,
    "Workroom in " + address.addressLocality + ", Ontario, Canada. Call " +
      business.telephone + " or email " + business.email + " to arrange a consultation.",
    "Service area includes " + business.areaServed.map(a => a.name).join(", ") +
      ". Contact Marilyn to confirm availability at your address, pricing and installation timing.",
    "## Workroom, services and projects",
    directory.join("\n"),
  ];
  const index = [...profile, "## Detailed reference",
    bullet("Consultation, product limits, common questions, installations and guides", origin + "/llms-full.txt"),
  ].join("\n\n") + "\n";

  const sections = [
    ...profile, "## From consultation to installation",
    bullet("Service and installation process", origin + "/services#designProcess"),
    ...select(services, "#workroom-overview p").map(text),
    ...select(services, ".our-story-detail").map(step =>
      "### " + text(step.querySelector("h3")) + "\n\n" + text(step.querySelector("p"))),
    "## Ordering, timing and installation",
    bullet("Workroom questions", origin + "/services#faq"),
    ...select(services, "#faq .wt-panel").map(row =>
      "### " + text(row.querySelector("h3")) + "\n\n" +
        select(row, ".acod-content li").map(text).join("\n\n")),
    "## Maxxmar Maxx-Zip exterior roller shades",
    bullet("Exterior shades and installation", origin + productPath),
    bullet("Maxxmar specifications", product.querySelector('#specifications a[href$=".pdf"]').href),
    "### Screen openness",
    tableMarkdown(product.querySelector("#fabrics table")),
    "### Sample colours and fabric codes",
    select(product, ".maxx-zip-swatch__label").map(label =>
      "- " + Array.from(label.children, text).join(" · ")).join("\n"),
    "### Operating systems and sizing",
    bullet("Sizing and mounting constraints", origin + productPath + "#specifications"),
    ...select(product, "#specifications .maxx-zip-copy p").slice(1).map(text),
    tableMarkdown(product.querySelector("#specifications table")),
    ...select(product, ".maxx-zip-spec-notes p").map(text),
    ...select(product, "details").map(row =>
      "### " + text(row.querySelector("summary")) + "\n\n" + text(row.querySelector("p"))),
  ];
  for (const [label, prefix, selector] of [
    ["Completed installations", "/gallery/room/", ".gallery-single-description"],
    ["Window treatment guides", "/blog/post/", 'meta[name="description"]'],
  ]) {
    sections.push("## " + label);
    for (const [url, page] of documents) {
      if (!url.startsWith(prefix)) continue;
      const detail = page.querySelector(selector);
      sections.push(bullet(text(page.querySelector("h1")), origin + url) + " — " +
        (detail.content || text(detail)));
    }
  }
  return { index, full: sections.join("\n\n") + "\n" };
};
