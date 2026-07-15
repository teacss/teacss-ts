import { expect, it } from "bun:test";
import { createMerger } from "@teacss/merge";
import { iconMergePlugin } from "./merge";

const cn = createMerger({ plugins: [iconMergePlugin] });

it("merges canonical icon utilities by their shared property", () => {
  expect(cn("icon:carbon-sun", "icon:carbon-moon")).toEqual("icon:carbon-moon");
  expect(cn("icon:carbon-sun?mask", "icon:carbon-moon?bg")).toEqual("icon:carbon-moon?bg");
  expect(cn("icon:carbon-sun@dark", "icon:carbon-moon@light")).toEqual("icon:carbon-sun@dark icon:carbon-moon@light");
  expect(cn("icon:carbon-sun!", "icon:carbon-moon")).toEqual("icon:carbon-sun!");
});

it("does not let lexically invalid icon utilities erase a canonical icon", () => {
  expect(cn("icon:carbon-sun", "icon:test:tea")).toEqual("icon:carbon-sun icon:test:tea");
  expect(cn("icon:carbon-sun", "icon:test--tea")).toEqual("icon:carbon-sun icon:test--tea");
  expect(cn("icon:carbon-sun", "icon:test-tea?bogus")).toEqual("icon:carbon-sun icon:test-tea?bogus");
});
