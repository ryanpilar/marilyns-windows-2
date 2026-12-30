import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ProjectCard from "./ProjectCard";

const project = {
  title: "Dining room",
  description: "A custom window treatment. ".repeat(8),
  path: "/gallery/room/dining-room",
  image: { thumbnail: { src: "/photo.jpg", width: 300, height: 200 }, alt: "Dining room" },
};

test.each(["grid", "latest", "related"])("%s cards support keyboard and pointer interaction", variant => {
  render(
    <MemoryRouter>
      <ProjectCard project={project} variant={variant} overlayId={variant === "grid" ? undefined : "details"} />
    </MemoryRouter>
  );
  const card = screen.getByRole("button", { name: /Toggle details/ });
  const close = screen.getByRole("button", { name: /Close card/, hidden: true });
  const overlay = close.closest(".gallery-click-overlay");
  expect(overlay.hasAttribute("inert")).toBe(true);
  fireEvent.keyDown(card, { key: " " });
  expect(overlay.hasAttribute("inert")).toBe(false);
  const link = screen.getByRole("link", { name: /View Project/ });
  expect(link.getAttribute("href")).toBe(project.path);
  fireEvent.keyDown(link, { key: "Enter" });
  expect(overlay.getAttribute("aria-hidden")).toBe("false");
  fireEvent.click(close);
  expect(document.activeElement).toBe(card);
  expect(overlay.getAttribute("aria-hidden")).toBe("true");
  fireEvent.click(card);
  expect(overlay.classList.contains("is-open")).toBe(true);
  fireEvent.keyDown(card, { key: "Enter" });
  expect(overlay.hasAttribute("inert")).toBe(true);
});
