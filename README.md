# CIN & LLPIN checker

[Open the checker](https://kumarabhishek111.github.io/filesure-cin-checker/)

Paste one Indian company or LLP identifier per line. Choose **Check identifiers** or press Ctrl/Command + Enter. Try examples appends a mixed sample. Filter the results by format or download the entire batch as CSV. Editing clears stale results. The input stays in the browser.

## Run and test

Open index.html directly. No packages, server, API keys or build step. Run `node test.js` with Node 18+ to test parsing, invalid fields, case handling, duplicates, a 10,000-row batch and CSV escaping. GitHub Pages serves the root of main.

## Data flow

1. index.html defines the layout and responsive styles. app.js handles inputs, selection and CSV download.
2. checker.js splits lines, preserves original line numbers and duplicates, skips blanks, trims edges and uppercases ASCII letters. A short malformed entry is classified by its shape to suggest corrections.
3. L17110MH1973PLC019786 splits into L (listed), 17110 (industry), MH (Maharashtra), 1973, PLC (public limited), 019786 (registration). Independent checks report multiple errors together. AAA-1234 carries no state, incorporation year or company listing information.
4. app.js inserts text nodes and renders at most 50 results at once. Very long identifiers are shortened in the display. CSV includes complete normalized identifiers, quotes cells and prefixes formula-like inputs with an apostrophe.

## Scope and sources

- [Government ASI manual, section 3.3.4](https://delhiplanning.delhi.gov.in/sites/default/files/Planning/asi_instruction_manual_2015-16.pdf#page=24) and [ownership codes](https://des2.mahaonline.gov.in/files/survey/Instruction_set_Revised_201819.pdf#page=23).
- [RBIH repository identifier patterns](https://development.docs.rbihub.in/pratirupa/reference/terms-of-use) and [CIN overview](https://razorpay.com/rize/blogs/corporate-identification-number).
- The 1850–current year range is a plausibility rule. State codes include aliases such as OR/OD and TG/TS. The local lists are practical lookups and can miss rare or historic codes. Update states and types in checker.js when new codes are confirmed.
- Format only. Numeric industry and registration fields are checked for width, not assignment. No cross-field legal checks, live registry lookup or verification of existence. Verify records with [MCA](https://www.mca.gov.in/). Processing is synchronous and memory use grows with the paste size.
