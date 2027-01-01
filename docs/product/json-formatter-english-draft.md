# JSON Formatter & Validator

**SEO title** · JSON Formatter and Validator with Exact Number Mode | ToolHug

**Meta description** · Format, minify, or validate JSON in your browser. Choose Exact Source mode to preserve number tokens, reject duplicate keys, and locate supported errors.

Paste an API response or configuration, choose a mode, and format it for reading or minify it for copying. Use Exact Source mode when a long identifier or a number’s original spelling matters.

## Format or check your JSON

1. Paste your JSON into the input.
2. Choose Native mode for ordinary JSON handling or Exact Source mode to retain number tokens and object key order.
3. Select Validate, Format, or Minify. Validation checks the current mode’s rules and leaves the result empty.
4. Check the result, then copy it or download the complete UTF-8 JSON file. Changing the mode keeps the input and clears the previous result.

## Compare the modes

Input

```json
{"price":1.2300,"count":1e3}
```

Native minified output

```json
{"price":1.23,"count":1000}
```

Exact Source minified output

```json
{"price":1.2300,"count":1e3}
```

## Common questions

**What happens to a long ID?** Native formatting rejects an unsafe integer such as `9007199254740993`. Native validation alone can accept the syntax. Exact Source mode keeps the digits in the resulting JSON text. A downstream parser may still round the number.

**How are duplicate keys handled?** Native mode keeps the last value. Exact Source mode rejects duplicate keys within the same object and can locate the repeated key.

**How do I find a syntax error?** Try `{"x":}` in Exact Source mode. When a detection point is available, use the locate action to jump to it. Lines and columns start at 1, and columns count UTF‑16 code units. Both modes provide a location when a reliable detection point is available; otherwise use the error category and guidance.

**Does exact formatting preserve every character?** Number tokens are preserved. Whitespace and string escape spellings can change. Both modes reject comments and trailing commas.

Convert records with the [CSV/JSON Converter](/office/csv-json/). For a separate review task, [compare JSON by field path](/developer/json-diff/).
