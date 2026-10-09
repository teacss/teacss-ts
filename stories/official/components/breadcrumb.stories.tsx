import { specimenRow, tone } from "@teacss/storybooks";
import { FolderIcon } from "lucide-react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-breadcrumb.json";

/** Each item owns its separator, so the final crumb cannot strand a chevron. */
const CURRENT = `breadcrumb-current ${tone.text}`;
const ITEM = `breadcrumb-item ${tone.muted}`;

const rows = [
  specimenRow("breadcrumb", [
    {
      caption: "breadcrumb · breadcrumb-list · breadcrumb-item · breadcrumb-link · breadcrumb-current — a wrapping trail whose final item suppresses its own chevron",
      node: (
        <nav aria-label="Breadcrumb" className="breadcrumb">
          <ol className="breadcrumb-list">
            <li className={ITEM}>
              <a className="breadcrumb-link decoration-line:underline@hover" href="#crumb-home">
                Home
              </a>
            </li>
            <li className={ITEM}>
              <a className="breadcrumb-link decoration-line:underline@hover" href="#crumb-documents">
                Documents
              </a>
            </li>
            <li className={ITEM}>
              <span aria-current="page" className={CURRENT}>
                Add document
              </span>
            </li>
          </ol>
        </nav>
      ),
    },
  ]),
  specimenRow("hidden items", [
    {
      caption: "A hidden tail leaves no separator on the last visible item; a hidden middle item does not end the trail.",
      node: (
        <div className="stack-column gap:3">
          <nav aria-label="Breadcrumb with hidden tail" className="breadcrumb">
            <ol className="breadcrumb-list">
              <li className={ITEM}>
                <a className="breadcrumb-link decoration-line:underline@hover" href="#crumb-hidden-tail-home">
                  Home
                </a>
              </li>
              <li className={ITEM}>
                <span aria-current="page" className={CURRENT}>
                  Current
                </span>
              </li>
              <li className={ITEM} hidden>
                Optional
              </li>
            </ol>
          </nav>
          <nav aria-label="Breadcrumb with hidden middle" className="breadcrumb">
            <ol className="breadcrumb-list">
              <li className={ITEM}>
                <a className="breadcrumb-link decoration-line:underline@hover" href="#crumb-hidden-middle-home">
                  Home
                </a>
              </li>
              <li className={ITEM} hidden>
                Optional
              </li>
              <li className={ITEM}>
                <span aria-current="page" className={CURRENT}>
                  Current
                </span>
              </li>
            </ol>
          </nav>
        </div>
      ),
    },
  ]),
  specimenRow("item-owned separator", [
    {
      caption: "ltr · rtl — the logical bordered chevron mirrors automatically and disappears on the last item",
      node: (
        <>
          <nav aria-label="Breadcrumb, left to right" className="breadcrumb" dir="ltr">
            <ol className="breadcrumb-list">
              <li className={ITEM}>
                <a className="breadcrumb-link decoration-line:underline@hover" href="#crumb-ltr">
                  Home
                </a>
              </li>
              <li className={ITEM}>
                <span aria-current="page" className={CURRENT}>
                  Documents
                </span>
              </li>
            </ol>
          </nav>
          <nav aria-label="Breadcrumb, right to left" className="breadcrumb" dir="rtl">
            <ol className="breadcrumb-list" lang="ar">
              <li className={ITEM}>
                <a className="breadcrumb-link decoration-line:underline@hover" href="#crumb-rtl">
                  الرئيسية
                </a>
              </li>
              <li className={ITEM}>
                <span aria-current="page" className={CURRENT}>
                  المستندات
                </span>
              </li>
            </ol>
          </nav>
        </>
      ),
    },
  ]),
  specimenRow("with icons", [
    {
      caption: "breadcrumb-link — the icon and label share one compact row while the item still owns the separator",
      node: (
        <nav aria-label="Breadcrumb with icons" className="breadcrumb">
          <ol className="breadcrumb-list">
            <li className={ITEM}>
              <a className="breadcrumb-link decoration-line:underline@hover" href="#crumb-icon-home">
                <FolderIcon className="w:4 h:4 flex-shrink:0" />
                Home
              </a>
            </li>
            <li className={ITEM}>
              <span aria-current="page" className={CURRENT}>
                Add document
              </span>
            </li>
          </ol>
        </nav>
      ),
    },
  ]),
  specimenRow("wrapping", [
    {
      caption: "flex-wrap:wrap · overflow-wrap:anywhere — a long trail stays inside a narrow shell instead of creating a horizontal scroller",
      node: (
        <nav aria-label="Breadcrumb, long trail" className="breadcrumb w:[20rem] max-w:100%">
          <ol className="breadcrumb-list">
            {["Home", "Workspaces", "Engineering", "Design system", "Components"].map((crumb) => (
              <li className={ITEM} key={crumb}>
                <a className="breadcrumb-link decoration-line:underline@hover" href={`#crumb-${crumb.toLowerCase().replace(" ", "-")}`}>
                  {crumb}
                </a>
              </li>
            ))}
            <li className={ITEM}>
              <span aria-current="page" className={CURRENT}>
                A-final-crumb-with-one-unreasonably-long-unbroken-name
              </span>
            </li>
          </ol>
        </nav>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory(
    "official-components--breadcrumb",
    rows,
    ["breadcrumb-breadcrumb-list-breadcrumb-item-breadcrumb-link-breadcrumb-current", "a-hidden-tail-leaves-no-separator-on-the-last-visible-item-a-hidden-middle-item", "ltr-rtl", "breadcrumb-link", "flex-wrap-wrap-overflow-wrap-anywhere"],
    learningRules,
    "breadcrumb",
  ),
});

export const Breadcrumb = meta.story({ name: "breadcrumb" });
