import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Header3 from "./Header3";

function setup() {
  render(<MemoryRouter><Header3 /></MemoryRouter>);
  return {
    toggle: screen.getByRole("button", { name: "Toggle My Social Media" }),
    first: screen.getByRole("link", { name: "My Facebook" }),
    last: screen.getByRole("link", { name: "My Instagram" }),
  };
}

test("arrow keys open and navigate social links, Escape restores focus", async () => {
  const { toggle, first, last } = setup();
  toggle.focus();
  fireEvent.keyDown(toggle, { key: "ArrowDown" });
  await waitFor(() => expect(document.activeElement).toBe(first));
  fireEvent.keyDown(first, { key: "ArrowDown" });
  await waitFor(() => expect(document.activeElement).toBe(last));
  fireEvent.keyDown(last, { key: "ArrowUp" });
  await waitFor(() => expect(document.activeElement).toBe(first));
  fireEvent.keyDown(first, { key: "Escape" });
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(toggle);
});

test("selecting a social link closes its dropdown", async () => {
  const { toggle, last } = setup();
  fireEvent.keyDown(toggle, { key: "ArrowUp" });
  await waitFor(() => expect(document.activeElement).toBe(last));
  last.addEventListener("click", event => event.preventDefault());
  fireEvent.click(last);
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
});

test("the Services destination and mobile submenu have separate controls", () => {
  setup();
  const link = screen.getByRole("link", { name: "Services" });
  const toggle = screen.getByRole("button", { name: "Toggle services menu" });
  fireEvent.click(toggle);
  expect(link.getAttribute("href")).toBe("/services");
  expect(toggle.getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(toggle);
  expect(toggle.getAttribute("aria-expanded")).toBe("false");
});
