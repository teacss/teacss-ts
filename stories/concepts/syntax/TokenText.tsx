import { SYNTAX_TEXT_CLASS_NAMES, syntaxColorRuns } from "./syntaxColors";

/** A class token in the editor's colors. An ancestor carries `SYNTAX_THEME_CLASS_NAME`. */
export function TokenText({ token }: { token: string }) {
  return syntaxColorRuns(token).map(({ text, role }, index) =>
    role ? (
      <span key={index} className={SYNTAX_TEXT_CLASS_NAMES[role]} data-syntax-role={role}>
        {text}
      </span>
    ) : (
      text
    ),
  );
}
