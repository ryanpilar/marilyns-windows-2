import { fireEvent, render, screen } from "@testing-library/react";
import { heroSlides } from "../../content/heroSlides";
import SliderSingle from "./SliderSingle";

const slide = heroSlides[0];

function finishImage(width) {
  const image = screen.getByRole("img");
  Object.defineProperties(image, {
    complete: { value: true },
    naturalWidth: { value: width },
  });
  if (width) fireEvent.load(image);
  else fireEvent.error(image);
}

test("a failed responsive image only becomes ready if the standard crop loads", () => {
  const report = jest.fn();
  render(<SliderSingle slide={slide} shouldLoad onImageStatus={report} />);
  finishImage(0);
  expect(report).not.toHaveBeenCalled();
  expect(screen.getByRole("img").src).toBe(slide.src);
  finishImage(slide.width);
  expect(report).toHaveBeenCalledWith(slide.id, "loaded");
});

test("a broken standard crop reports failure instead of advancing autoplay", () => {
  const report = jest.fn();
  render(<SliderSingle slide={slide} shouldLoad onImageStatus={report} />);
  finishImage(0);
  finishImage(0);
  expect(report).toHaveBeenCalledTimes(1);
  expect(report).toHaveBeenCalledWith(slide.id, "failed");
});
