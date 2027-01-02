const { path: productPath, definition, serviceDescription } = require("../src/content/maxxZip.json");
const { slug: shuttersSlug } = require("../src/content/shutters.json");
const compact = value => value.trim().replace(/\s+/g, " ");
const text = node => compact(node.textContent);
const select = (node, selector) => Array.from(node.querySelectorAll(selector));
const bullet = (label, url) => "- [" + label + "](" + url + ")";

function tableMarkdown(table) {
  const rows = select(table, "tr").map(row =>
    Array.from(row.cells, cell => text(cell).replaceAll("|", "\\|")));
  rows.splice(1, 0, rows[0].map(() => "---"));
  return rows.map(row => "| " + row.join(" | ") + " |").join("\n");
}

// Use published records directly. Read rich copy and tables from their rendered HTML.
module.exports = function references(documents, { business, CANONICAL_ORIGIN: origin, projects, blogEntries, maxxZipDetails }) {
  const { PRODUCT_SPECS_URL, popularFabrics, faqGroups } = maxxZipDetails;
  const product = documents.get(productPath);
  const shutters = blogEntries.find(entry => entry.slug === shuttersSlug);
  const shutterSections = select(documents.get(shutters.path), ".shutter-guide section[id]");
  const guideUrl = origin + productPath;
  const summary = definition + " " + serviceDescription;
  const facts = select(product, ".maxx-zip-fact-strip dt").map(term =>
    "- **" + text(term) + "** — " + text(term.nextElementSibling));
  const guideCopy = id => select(product.getElementById(id), "h2, h3, p:not(.maxx-zip-kicker), dt, dd")
    .map((node, i) => {
      if (i === 0 && node.matches("h2, h3")) return "### [" + text(node) + "](" + guideUrl + "#" + id + ")";
      if (node.matches("h3, dt")) return "#### " + text(node);
      return text(node);
    });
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
  const index = [...profile, "## Maxx-Zip outdoor shades", summary,
    bullet("How the system works", guideUrl + "#how-it-works"),
    bullet("Shade sizes and controls", guideUrl + "#specifications"),
    bullet("In-home consultation and installation", guideUrl + "#consultation"),
    "## Custom interior shutters",
    bullet(shutters.title, origin + shutters.path),
    shutters.metaDescription,
    "## Detailed reference",
    bullet("Consultation, product limits, common questions, installations and guides", origin + "/llms-full.txt"),
  ].join("\n\n") + "\n";

  const sections = [
    ...profile, "## From consultation to installation",
    bullet("Service and installation process", origin + "/services#designProcess"),
    ...select(services, "#workroom-overview p").map(text),
    ...select(services, "[data-design-step]").map(step =>
      "### " + text(step.querySelector("h3")) + "\n\n" + text(step.querySelector("p"))),
    "## Ordering, timing and installation",
    bullet("Workroom questions", origin + "/services#faq"),
    ...select(services, "#faq [aria-controls]").map(question => {
      const answer = services.getElementById(question.getAttribute("aria-controls"));
      return "### " + text(question) + "\n\n" + select(answer, "li").map(text).join("\n\n");
    }),
    "## Maxxmar Maxx-Zip exterior roller shades",
    summary,
    bullet("Exterior shades and installation", guideUrl),
    bullet("Maxxmar specifications", PRODUCT_SPECS_URL),
    facts.join("\n"),
    ...guideCopy("applications"),
    ...guideCopy("how-it-works"),
    ...guideCopy("outdoor-living"),
    ...guideCopy("fabric-openness"),
    tableMarkdown(product.querySelector("#fabrics table")),
    ...guideCopy("fabric-options"),
    "### Sample colours and fabric codes",
    popularFabrics.map(({ openness, colour, code }) =>
      "- " + [openness, colour, code].join(" · ")).join("\n"),
    "### Controls and sizing",
    bullet("Sizing and mounting constraints", guideUrl + "#specifications"),
    ...select(product, "#specifications h2 ~ p").map(text),
    ...guideCopy("sizing-example"),
    ...guideCopy("controls"),
    tableMarkdown(product.querySelector("#specifications table")),
    ...select(product, "[data-spec-notes] p").map(text),
    ...guideCopy("care"),
    ...guideCopy("consultation"),
    bullet("Maxx-Zip questions and answers", guideUrl + "#faq"),
    ...faqGroups.flatMap(({ title, questions }) => [
      "### " + title,
      ...questions.map(({ question, answer }) => "#### " + question + "\n\n" + answer),
    ]),
    "## Custom interior shutters",
    ...shutterSections.flatMap(section => [
      "### [" + text(section.querySelector("h2")) + "](" + origin + shutters.path + "#" + section.id + ")",
      ...select(section, "h3, summary, p:not(.shutter-label):not([aria-live])").map(node =>
        node.matches("h3, summary") ? "#### " + text(node) : text(node)),
    ]),
    "## Completed installations",
    ...projects.map(project =>
      bullet(compact(project.title), origin + project.path) + " — " + compact(project.description)),
    "## Window treatment guides",
    // Maxx-Zip already has its own detailed section above.
    ...blogEntries.filter(entry => entry.path !== productPath).map(entry =>
      bullet(compact(entry.descriptiveTitle), origin + entry.path) + " — " + (entry.metaDescription || entry.blogSummary).trim()),
  ];
  return { index, full: sections.join("\n\n") + "\n" };
};
