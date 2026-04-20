# @teacss/postcss

PostCSS integration for TeaCSS.

```js
import teacss from "@teacss/postcss";

export default {
  plugins: [teacss()],
};
```

Use `/* @teacss-placeholder */` in your CSS to control where generated utilities are injected. Without a placeholder, generated CSS is appended after the input CSS.
