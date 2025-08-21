# tidlify

Convert markdown file with `<tidly>` tags to interactive TiddlyWiki HTML.

## Usage

```
/tidlify <filename>
```

## Command

```bash
node tidlify.js {{args}}
```

## Description

Converts a markdown file containing custom `<tidly title="Title">content</tidly>` tags into a self-contained interactive TiddlyWiki HTML file. The system:

- Parses markdown content and transforms nested `<tidly>` elements into interconnected tiddlers
- Supports nested tidly tags, creating linked tiddlers
- Generates a completely self-contained HTML file with no external dependencies
- Creates wiki links `[[Title]]` for nested tidly tags
- Includes search functionality and smooth navigation