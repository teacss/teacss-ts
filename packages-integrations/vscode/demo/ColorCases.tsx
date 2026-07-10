type ClassValue = string | false | null | undefined;

function cn(...values: ClassValue[]) {
  return values.filter(Boolean).join(" ");
}

const expanded = true;
const disabled = false;

const helperClassName = cn("m-t:1 text-color:slate-850", expanded && "text-color:white bg-color:red-500@hover", disabled && "opacity:50@disabled");

export function ColorCases() {
  return (
    <main className="d:flex flex-direction:column gap:4 p:4 bg-color:slate-950 text-color:slate-100">
      <section data-case="property operator number" className="p:4 m:-4 p-x:8 p-y:2 gap:4 w:full h:32 top:4 inset:0 z:10 opacity:50" />

      <section data-case="layout utilities" className="d:flex d:block d:none relative d:grid d:inline-flex" />

      <section data-case="named keywords and CSS named colors" className="text-align:center font-weight:bold position:relative d:block overflow:hidden cursor:pointer bg-color:white text-color:black" />

      <section data-case="theme literal and color-like values" className="bg-color:red-500 text-color:blue-400 border-color:slate-600 bg-color:#3b82f6 fill-color:current stroke-color:transparent" />

      <section data-case="numbers scale keywords and strings" className="text-size:16px text-size:sm text-size:lg radius:4 shadow:md" />

      <section data-case="important flag and variable sigil" className="bg-color:red-500! p:4! d:flex! p:$space-4 text-color:$color-card" />

      <section data-case="arbitrary value brackets and escaped spaces" className="w:[calc(100%-1rem)] bg-position:[center_top] grid-columns:[repeat(2,_minmax(0,_1fr))] content:['Ready']" />

      <section
        data-case="pseudo negation responsive and at-rule conditions"
        className="bg-color:blue-500@hover text-color:white@focus bg-color:red-400@active opacity:50@disabled d:flex@!disabled text-size:lg@md p:8@lg d:flex@sm bg-color:red-500@xl text-size:sm@max-md bg-color:red-500@media(min-width:768px) bg-color:red-500@supports(display:grid)"
      />

      <section data-case="pseudo-elements selector and combinator conditions" className="content:['']@::before text-color:slate-900@::placeholder m:0@>li p:2@_svg gap:2@+span text-color:blue-400@~span bg-color:red-500@[&:hover] bg-color:red-500@.is-active" />

      <section data-case="variant group delimiters" className="{p:4;text-color:white;bg-color:red-500}@hover {d:flex;gap:4}@md" />

      <section data-case="helper expressions keep host syntax colors" className={helperClassName} />
    </main>
  );
}
