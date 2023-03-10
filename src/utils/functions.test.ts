import {
  parseBooleanValue,
  parseEnumeratedValue,
  parseNumericValue,
  parsePointValue,
} from "./functions";
import { PixiEvents } from "../types";
import { ObservablePoint } from "pixi.js";

describe("Functions", () => {
  test("Parsers", () => {
    const point = new ObservablePoint(() => null, null);
    expect(parseBooleanValue("true", true)).toEqual(true);
    expect(parseBooleanValue("false", true)).toEqual(false);
    expect(parseBooleanValue("wrong", true)).toEqual(true);
    expect(
      parseEnumeratedValue(
        PixiEvents.StyleUpdate,
        Object.values(PixiEvents),
        PixiEvents.ChildAdded
      )
    ).toEqual(PixiEvents.StyleUpdate);
    expect(
      parseEnumeratedValue(
        "wrong",
        Object.values(PixiEvents),
        PixiEvents.ChildAdded
      )
    ).toEqual(PixiEvents.ChildAdded);
    expect(parseNumericValue("12", 23)).toEqual(12);
    expect(parseNumericValue("wrong", 23)).toEqual(23);
    expect(parsePointValue("", point)).toEqual(
      expect.objectContaining({ x: 0, y: 0 })
    );
    expect(parsePointValue("1 2", point)).toEqual(
      expect.objectContaining({ x: 1, y: 2 })
    );
    expect(parsePointValue("3px 4px", point)).toEqual(
      expect.objectContaining({ x: 3, y: 4 })
    );
  });
});
