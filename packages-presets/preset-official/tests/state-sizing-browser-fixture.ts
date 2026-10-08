export const stateSizingMarkup = `
<section id="state-sizing-toggles">
  <input id="toggle-direct-disabled" class="toggle" type="checkbox" disabled>
  <button id="toggle-aria-disabled" class="toggle" role="switch" aria-checked="false" aria-disabled="true">ARIA</button>
  <label id="toggle-wrapped-disabled" class="toggle"><input type="checkbox" checked disabled aria-label="Wrapped disabled"></label>
  <label id="toggle-dynamic-disabled" class="toggle"><input type="checkbox" aria-label="Dynamic disabled"></label>
  <label id="toggle-nested-disabled" class="toggle"><span><input type="checkbox" disabled aria-label="Nested disabled"></span></label>
  <fieldset disabled>
    <legend><label id="toggle-first-legend" class="toggle"><input type="checkbox" aria-label="First legend exception"></label></legend>
    <label id="toggle-fieldset-disabled" class="toggle"><input type="checkbox" aria-label="Fieldset disabled"></label>
    <legend><label id="toggle-second-legend" class="toggle"><input type="checkbox" aria-label="Second legend disabled"></label></legend>
  </fieldset>
</section>
<template id="state-sizing-geometry">
  <div id="density-controls" style="display:grid;gap:1rem;padding:1rem;max-width:100%">
    <input id="density-input" class="input" aria-label="Name" value="مُحَمَّدٌ ชื่อผู้ใช้ Ågjpq 汉字">
    <textarea id="density-textarea" class="textarea" aria-label="Description">Description / 描述</textarea>
    <textarea id="density-textarea-rows" class="textarea" rows="6" aria-label="Long description">Long description / 较长描述</textarea>
    <button id="density-button" class="btn">Save 保存 حفظ</button>
    <select id="density-select" class="select" aria-label="Language"><option>English / 中文</option></select>
    <input id="density-file" class="file-input" type="file" aria-label="Upload file">
    <label id="density-shell" class="input-shell"><span class="input-affix">Name</span><input id="density-shell-input" aria-label="Shell name" value="مُحَمَّدٌ ชื่อผู้ใช้ Ågjpq 汉字"></label>
    <div id="density-grid" class="input-shell input-shell--grid"><span class="input-affix input-affix--inline-start">Name</span><input id="density-grid-input" aria-label="Grid name" value="مُحَمَّدٌ ชื่อผู้ใช้ Ågjpq 汉字"></div>
    <div class="input-shell"><div id="density-nested-shell" class="input-shell"><input id="density-nested-input" aria-label="Nested name" value="Nested / 嵌套"></div></div>
  </div>
  <div id="dropdown-minimum" class="dropdown-panel">X</div>
  <div id="dropdown-floating" class="dropdown-panel dropdown-panel--floating">X</div>
  <div id="dropdown-positioned" class="dropdown-content">X</div>
  <div id="dropdown-popover" class="dropdown-panel dropdown-panel--popover" popover="manual">X</div>
  <div id="dropdown-long" class="dropdown-panel">A long menu label with enough natural width to exceed the viewport but still wrap inside its cap</div>
  <dialog id="footer-modal" class="modal" open>
    <div class="modal-body" style="height:1200px;flex:none">Long body<div style="margin-top:auto" id="modal-last-line">Last body line</div></div>
    <form class="modal-footer bg-color:white"><button>Last action</button></form>
  </dialog>
  <dialog id="footer-sheet" class="sheet" open hidden>
    <div class="modal-body" style="height:1200px;flex:none">Long body<div style="margin-top:auto" id="sheet-last-line">Last body line</div></div>
    <form class="modal-footer pos:static i-n:auto i-n:auto@sm m-n:0 m-n:0@sm p-n:0 p-n:0@sm bg-color:white"><button>Last action</button></form>
  </dialog>
  <div class="sheet--block-start sheet--inline-end sheet--block-end sheet--inline-start sheet--safe-area" hidden></div>
</template>`;

// Serialized into the existing browser fixture; keep all runtime helpers local.
export async function checkStateSizing() {
  const results: { name: string; passed: boolean }[] = [];
  const check = (name: string, passed: boolean) => results.push({ name, passed });
  const element = (id: string) => document.getElementById(id)!;
  const style = (id: string) => getComputedStyle(element(id));
  const disabledFeedback = (id: string) => style(id).opacity === "0.64" && style(id).cursor === "not-allowed";
  const enabledFeedback = (id: string) => style(id).opacity === "1" && style(id).cursor === "pointer";

  for (const id of ["toggle-direct-disabled", "toggle-aria-disabled", "toggle-wrapped-disabled", "toggle-fieldset-disabled", "toggle-second-legend"]) {
    check(`${id} exposes disabled feedback`, disabledFeedback(id));
  }
  check("first fieldset legend keeps native enabled exception", enabledFeedback("toggle-first-legend"));
  check("nested disabled input does not control outer toggle", enabledFeedback("toggle-nested-disabled"));
  const dynamic = element("toggle-dynamic-disabled").querySelector("input")!;
  dynamic.focus();
  check("enabled wrapped input can receive keyboard focus", document.activeElement === dynamic);
  dynamic.disabled = true;
  dynamic.blur();
  dynamic.focus();
  check("dynamic disabled input dims its track and rejects focus", disabledFeedback("toggle-dynamic-disabled") && document.activeElement !== dynamic);
  dynamic.disabled = false;
  dynamic.focus();
  check("reenabling input restores feedback and focus", enabledFeedback("toggle-dynamic-disabled") && document.activeElement === dynamic);
  const checked = element("toggle-wrapped-disabled").querySelector("input")!;
  const before = getComputedStyle(element("toggle-wrapped-disabled"), "::before").translate;
  checked.checked = false;
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  await Promise.all(
    element("toggle-wrapped-disabled")
      .getAnimations({ subtree: true })
      .map((animation) => animation.finished.catch(() => undefined)),
  );
  check("disabled wrapper still reflects checked state", before !== getComputedStyle(element("toggle-wrapped-disabled"), "::before").translate);
  checked.checked = true;

  const frame = document.createElement("iframe");
  frame.title = "Official component geometry regressions";
  frame.style.cssText = "position:fixed;left:0;top:0;height:800px;border:0;width:1024px;opacity:0;pointer-events:none";
  const loaded = new Promise<void>((resolve) => frame.addEventListener("load", () => resolve(), { once: true }));
  const css = [...document.querySelectorAll("style")].map((sheet) => sheet.textContent).join("\n");
  const markup = (element("state-sizing-geometry") as HTMLTemplateElement).innerHTML;
  frame.srcdoc = `<!doctype html><html><head><style>${css}</style><style>body{margin:0;padding:0;font:16px system-ui}dialog{box-sizing:border-box}form{margin-block-start:0}</style></head><body>${markup}</body></html>`;
  document.body.append(frame);
  await loaded;
  const doc = frame.contentDocument!;
  const win = frame.contentWindow!;
  const item = (id: string) => doc.getElementById(id)!;
  const computed = (node: Element) => win.getComputedStyle(node);
  const close = (left: number, right: number) => Math.abs(left - right) < 1;
  const nextFrame = () => new Promise<void>((resolve) => win.requestAnimationFrame(() => resolve()));
  const modal = item("footer-modal") as HTMLDialogElement;
  const sheet = item("footer-sheet") as HTMLDialogElement;
  const popover = item("dropdown-popover");
  const popoverSupported = typeof popover.showPopover === "function";

  for (const width of [320, 768]) {
    frame.style.width = `${width}px`;
    for (const fontSize of [16, 32]) {
      doc.documentElement.style.fontSize = `${fontSize}px`;
      for (const scaling of [0.5, 0.9, 1]) {
        doc.documentElement.style.setProperty("--spacing", `${0.25 * scaling}rem`);
        for (const direction of ["ltr", "rtl"]) {
          doc.documentElement.dir = direction;
          await nextFrame();
          const label = `${width}px/${fontSize}px/spacing-${0.25 * scaling}rem/${direction}`;
          for (const id of ["density-input", "density-textarea", "density-button", "density-select", "density-file", "density-shell-input", "density-grid-input", "density-nested-input"]) {
            const control = item(id);
            const value = computed(control);
            const contentHeight = control.getBoundingClientRect().height - Number.parseFloat(value.paddingTop) - Number.parseFloat(value.paddingBottom) - Number.parseFloat(value.borderTopWidth) - Number.parseFloat(value.borderBottomWidth);
            check(`${id} fits its text line ${label}`, contentHeight + 0.5 >= Number.parseFloat(value.lineHeight));
          }
          for (const [shellId, inputId] of [
            ["density-shell", "density-shell-input"],
            ["density-grid", "density-grid-input"],
            ["density-nested-shell", "density-nested-input"],
          ]) {
            const shell = item(shellId).getBoundingClientRect();
            const input = item(inputId).getBoundingClientRect();
            check(`${shellId} contains its own input ${label}`, input.top >= shell.top && input.bottom <= shell.bottom);
          }
          const rows = item("density-textarea-rows");
          const rowStyle = computed(rows);
          check(`textarea respects six text rows ${label}`, rows.getBoundingClientRect().height >= Number.parseFloat(rowStyle.lineHeight) * 6 + Number.parseFloat(rowStyle.paddingTop) + Number.parseFloat(rowStyle.paddingBottom));
          if (scaling === 1 && fontSize === 16) {
            for (const id of ["density-input", "density-button", "density-select", "density-file", "density-shell"]) {
              check(`${id} preserves default density ${label}`, close(item(id).getBoundingClientRect().height, width >= 768 ? 32 : 36));
            }
            check(`textarea preserves its twenty-unit minimum ${label}`, close(Number.parseFloat(computed(item("density-textarea")).minBlockSize), 80));
          }
        }
      }
    }
  }
  doc.documentElement.style.removeProperty("--spacing");
  item("density-controls").hidden = true;

  for (const width of [120, 320, 1024]) {
    frame.style.width = `${width}px`;
    for (const fontSize of [16, 24]) {
      doc.documentElement.style.fontSize = `${fontSize}px`;
      for (const spacing of [0.125, 0.25, 0.5]) {
        doc.documentElement.style.setProperty("--spacing", `${spacing}rem`);
        for (const direction of ["ltr", "rtl"]) {
          doc.documentElement.dir = direction;
          modal.hidden = true;
          sheet.hidden = true;
          if (popoverSupported) popover.showPopover();
          await nextFrame();
          const label = `${width}px/${fontSize}px/${spacing}rem/${direction}`;
          const cap = Math.max(0, width - fontSize * 2);
          const minimum = Math.min(spacing * fontSize * 32, cap);
          const paths = ["dropdown-minimum", "dropdown-floating", "dropdown-positioned", ...(popoverSupported ? ["dropdown-popover"] : [])];
          for (const id of paths) {
            check(`${id} logical minimum ${label}`, close(item(id).getBoundingClientRect().width, minimum));
          }
          const longWidth = item("dropdown-long").getBoundingClientRect().width;
          check(`long dropdown stays within cap ${label}`, longWidth >= minimum - 1 && longWidth <= cap + 1);
          if (popoverSupported) popover.hidePopover();
        }
        // Footer measurements need enough width for the action's intrinsic text.
        if (width === 120) continue;
        modal.hidden = false;
        await nextFrame();
        const footer = modal.querySelector("form")!;
        const expected = (width >= 768 ? 8 : 4) * spacing * fontSize;
        const footerStyle = computed(footer);
        const label = `${width}px/${fontSize}px/${spacing}rem`;
        check(`modal footer tracks padding ${label}`, close(Number.parseFloat(computed(modal).paddingBottom), expected) && close(Number.parseFloat(footerStyle.paddingBottom), expected) && close(Number.parseFloat(footerStyle.marginBottom), -expected) && close(Number.parseFloat(footerStyle.insetBlockEnd), -expected));
        modal.scrollTop = modal.scrollHeight;
        const modalBottom = modal.getBoundingClientRect().bottom - Number.parseFloat(computed(modal).borderBottomWidth);
        check(`modal action and last line remain reachable ${label}`, footer.querySelector("button")!.getBoundingClientRect().bottom <= modalBottom + 1 && item("modal-last-line").getBoundingClientRect().bottom <= footer.getBoundingClientRect().top + 1);
        modal.hidden = true;
        for (const side of ["block-start", "inline-end", "block-end", "inline-start"]) {
          for (const safeArea of [false, true]) {
            sheet.className = `sheet sheet--${side}${safeArea ? " sheet--safe-area" : ""}`;
            sheet.hidden = false;
            sheet.style.transition = "none";
            await nextFrame();
            const sheetFooter = sheet.querySelector("form")!;
            const sheetFooterStyle = computed(sheetFooter);
            check(`sheet footer stays static ${side}/${safeArea}/${label}`, sheetFooterStyle.position === "static" && sheetFooterStyle.insetBlockEnd === "auto" && Number.parseFloat(sheetFooterStyle.marginBottom) === 0 && Number.parseFloat(sheetFooterStyle.paddingBottom) === 0);
            sheet.scrollTop = sheet.scrollHeight;
            const bottom = sheet.getBoundingClientRect().bottom - Number.parseFloat(computed(sheet).borderBottomWidth);
            check(`sheet action and last line remain reachable ${side}/${safeArea}/${label}`, sheetFooter.querySelector("button")!.getBoundingClientRect().bottom <= bottom + 1 && item("sheet-last-line").getBoundingClientRect().bottom <= sheetFooter.getBoundingClientRect().top + 1);
            sheet.hidden = true;
          }
        }
      }
    }
  }
  frame.remove();
  return results;
}
