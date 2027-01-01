# CSV to JSON and JSON to CSV Converter

**SEO title** · CSV to JSON and JSON to CSV Converter | ToolHug

**Meta description** · Convert comma-separated CSV to JSON strings or export JSON records as CSV in your browser. Review the result and copy or download a UTF-8 file.

Convert a spreadsheet export to JSON or turn API records into a CSV file. Choose how to handle column headers or nested objects, then inspect the output before copying or downloading it.

## Convert either way

1. Select a direction and paste your data.
2. For CSV to JSON, keep the default array of rows or choose objects with the first row as field names. CSV fields become strings.
3. For JSON to CSV, choose strict or compatibility parsing. Leave nested objects as JSON text or expand object fields into columns. For wrapped records, choose a record path if needed.
4. Convert, check the result and diagnostics, and open the table preview if helpful. The preview shows up to 12 rows and 12 columns, with long cells shortened. Copy or download the complete UTF-8 output.

## CSV to JSON example

Choose objects with the first row as field names.

```csv
id,note
00123,"blue, large"
```

Equivalent JSON output

```json
[{"id":"00123","note":"blue, large"}]
```

## JSON to CSV example

Choose separate columns for nested object fields.

```json
[{"id":9007199254740993,"user":{"code":"001"},"note":null},{"id":2,"note":""}]
```

```csv
"id","user.code","note"
"9007199254740993","001","null"
"2","",""
```

## Common questions

**Can I round-trip the original types?** CSV-to-JSON reads cells as strings. JSON null becomes the text `null` in CSV. Missing fields and empty strings can become the same empty cell. Dotted headers stay flat when read back.

**Which CSV dialect works?** Use commas and standard double quotes. Quote fields containing commas or line breaks, and double an embedded quote. Tab- and semicolon-delimited inputs are outside this conversion format. Field line endings are normalised to LF.

**Can I open the result in a spreadsheet?** The download uses UTF‑8 with the same text as the result box. Import ID columns as text to preserve leading zeros and long values in the spreadsheet. Review formula-like cells before importing.

**What if conversion fails?** The input stays in place and the old result clears. Use the locate action when a reliable position is available. For an empty or duplicate header, check the first row.

Check a JSON input with [JSON Formatter](/developer/json-formatter/). For Markdown output, use the [Markdown table converter](/office/markdown-table/).
