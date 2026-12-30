import { act, render } from "@testing-library/react";
import loadScriptOnce from "./loadScriptOnce";
import useMasonry from "./useMasonry";

jest.mock("./loadScriptOnce");

function Grid({ filter }) {
  const ref = useMasonry(filter);
  return <div ref={ref} />;
}

let ready;
let instance;

beforeEach(() => {
  loadScriptOnce.mockReturnValue(new Promise(resolve => { ready = resolve; }));
  instance = { arrange: jest.fn(), destroy: jest.fn() };
  window.Isotope = jest.fn(() => instance);
});

afterEach(() => { delete window.Isotope; });

test("leaving the gallery while Isotope loads does not create a detached grid", async () => {
  const { unmount } = render(<Grid filter="*" />);
  unmount();
  await act(async () => { ready(); });
  expect(window.Isotope).not.toHaveBeenCalled();
});

test("use the latest filter during startup and destroy the same instance on exit", async () => {
  const { rerender, unmount } = render(<Grid filter="*" />);
  rerender(<Grid filter=".Bedroom" />);
  await act(async () => { ready(); });
  expect(window.Isotope).toHaveBeenCalledWith(expect.any(HTMLElement),
    expect.objectContaining({ filter: ".Bedroom" }));
  rerender(<Grid filter=".Dining" />);
  expect(instance.arrange).toHaveBeenCalledWith({ filter: ".Dining" });
  unmount();
  expect(instance.destroy).toHaveBeenCalledTimes(1);
});
