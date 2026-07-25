# Third-Party Notices

`@teacss/merge` includes code adapted from
[class-variance-authority](https://github.com/joe-bell/cva):

> Copyright 2022 Joe Bell. All rights reserved.

The adapted code is licensed under the Apache License, Version 2.0. The full
license is provided in `LICENSE-APACHE`.

TeaCSS modified the code in 2026 to expose `defineVariants` from the merge
package, reuse TeaCSS's existing `ClassValue` and class-value normalization,
and integrate the implementation with the package's build and tests.

The migration source included an inline implementation derived from
[clsx](https://github.com/lukeed/clsx). TeaCSS uses its existing class-value
normalizer instead, but retains the original attribution and license here:

> MIT License
>
> Copyright (c) Luke Edwards (lukeed.com)
>
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in
> all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.
