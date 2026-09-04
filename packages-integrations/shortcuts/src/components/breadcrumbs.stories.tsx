import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import { FolderIcon } from "lucide-react";
import preview from "#.storybook/preview";

/** Each item owns its separator, so the final crumb cannot strand a chevron. */
const CURRENT = `breadcrumbs-current ${tone.text}`;
const ITEM = `breadcrumbs-item ${tone.muted}`;

const rows = [
  specimenRow("breadcrumbs", [
    {
      caption: "breadcrumbs · breadcrumbs-list · breadcrumbs-item · breadcrumbs-link · breadcrumbs-current — a wrapping trail whose final item suppresses its own chevron",
      node: (
        <nav aria-label="Breadcrumb" className="breadcrumbs">
          <ol className="breadcrumbs-list">
            <li className={ITEM}>
              <a className="breadcrumbs-link" href="#crumb-home">
                Home
              </a>
            </li>
            <li className={ITEM}>
              <a className="breadcrumbs-link" href="#crumb-documents">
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
  specimenRow("item-owned separator", [
    {
      caption: "ltr · rtl — the logical bordered chevron mirrors automatically and disappears on the last item",
      node: (
        <>
          <nav aria-label="Breadcrumb, left to right" className="breadcrumbs" dir="ltr">
            <ol className="breadcrumbs-list">
              <li className={ITEM}>
                <a className="breadcrumbs-link" href="#crumb-ltr">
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
          <nav aria-label="Breadcrumb, right to left" className="breadcrumbs" dir="rtl">
            <ol className="breadcrumbs-list">
              <li className={ITEM}>
                <a className="breadcrumbs-link" href="#crumb-rtl">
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
      caption: "breadcrumbs-link — the icon and label share one compact row while the item still owns the separator",
      node: (
        <nav aria-label="Breadcrumb with icons" className="breadcrumbs">
          <ol className="breadcrumbs-list">
            <li className={ITEM}>
              <a className="breadcrumbs-link" href="#crumb-icon-home">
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
        <nav aria-label="Breadcrumb, long trail" className="breadcrumbs w:[20rem] max-w:100%">
          <ol className="breadcrumbs-list">
            {["Home", "Workspaces", "Engineering", "Design system", "Components"].map((crumb) => (
              <li className={ITEM} key={crumb}>
                <a className="breadcrumbs-link" href={`#crumb-${crumb.toLowerCase().replace(" ", "-")}`}>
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
  title: "shortcuts/breadcrumbs",
  component: VariantGrid,
  args: { rows },
});

export const Breadcrumbs = meta.story({ name: "breadcrumbs" });
