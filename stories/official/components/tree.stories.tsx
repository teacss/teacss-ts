import { specimenRow, tone } from "@teacss/storybooks";
import { ChevronRightIcon, FileIcon, FolderIcon } from "lucide-react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-tree.json";

const rows = [
  specimenRow("tree", [
    {
      caption: "tree · tree-item · tree-disclosure · tree-summary · tree-branch — Native nested lists and disclosures, not an ARIA tree widget.",
      node: (
        // biome-ignore lint/a11y/noRedundantRoles: Preserve Safari list semantics after removing list markers.
        <ul className={`tree ${tone.text} w:[22rem] max-w:100%`} aria-label="Project files" role="list">
          <li className="tree-item">
            <details className="tree-disclosure" open>
              <summary className="tree-summary">
                <ChevronRightIcon className="tree-chevron" aria-hidden="true" />
                <FolderIcon className="tree-icon" aria-hidden="true" />
                <span className="tree-label">src</span>
              </summary>
              {/* biome-ignore lint/a11y/noRedundantRoles: Preserve Safari list semantics after removing list markers. */}
              <ul className={`tree-branch ${tone.line}`} role="list">
                <li className="tree-item">
                  <details className="tree-disclosure">
                    <summary className="tree-summary">
                      <ChevronRightIcon className="tree-chevron" aria-hidden="true" />
                      <FolderIcon className="tree-icon" aria-hidden="true" />
                      <span className="tree-label">pages</span>
                    </summary>
                    {/* biome-ignore lint/a11y/noRedundantRoles: Preserve Safari list semantics after removing list markers. */}
                    <ul className={`tree-branch ${tone.line}`} role="list">
                      <li className="tree-item">
                        <div className="tree-row">
                          <span className="tree-spacer" aria-hidden="true" />
                          <FileIcon className="tree-icon" aria-hidden="true" />
                          <span className="tree-label">index.astro</span>
                        </div>
                      </li>
                    </ul>
                  </details>
                </li>
                <li className="tree-item">
                  <div className="tree-row">
                    <span className="tree-spacer" aria-hidden="true" />
                    <FileIcon className="tree-icon" aria-hidden="true" />
                    <strong className="tree-label">index.css</strong>
                  </div>
                </li>
              </ul>
            </details>
          </li>
          <li className="tree-item">
            <div className="tree-row">
              <span className="tree-spacer" aria-hidden="true" />
              <FileIcon className="tree-icon" aria-hidden="true" />
              <span className="tree-label">a-long-file-name-that-wraps-without-hiding-the-extension.config.ts</span>
            </div>
          </li>
        </ul>
      ),
    },
  ]),
  specimenRow("direction", [
    {
      caption: "tree-chevron · tree-icon · tree-label · tree-row · tree-spacer — Logical indentation and independent disclosure state in RTL; the chevron composes tree-chevron--open with details[open].",
      node: (
        // biome-ignore lint/a11y/noRedundantRoles: Preserve Safari list semantics after removing list markers.
        <ul className={`tree ${tone.text} w:[22rem] max-w:100%`} dir="rtl" lang="ar" aria-label="ملفات المشروع" role="list">
          <li className="tree-item">
            <details className="tree-disclosure">
              <summary className="tree-summary">
                <ChevronRightIcon className="tree-chevron" aria-hidden="true" />
                <FolderIcon className="tree-icon" aria-hidden="true" />
                <span className="tree-label">المشروع</span>
              </summary>
              {/* biome-ignore lint/a11y/noRedundantRoles: Preserve Safari list semantics after removing list markers. */}
              <ul className={`tree-branch ${tone.line}`} role="list">
                <li className="tree-item">
                  <div className="tree-row">
                    <span className="tree-spacer" aria-hidden="true" />
                    <FileIcon className="tree-icon" aria-hidden="true" />
                    <span className="tree-label">المستند</span>
                  </div>
                </li>
              </ul>
            </details>
          </li>
        </ul>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--tree", rows, ["tree", "rtl"], learningRules, "tree"),
});
export const Tree = meta.story({ name: "tree" });
