# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This project converts Markdown files with custom `<tidly>` tags into interactive TiddlyWiki HTML files. The system parses markdown content and transforms nested `<tidly>` elements into interconnected tiddlers in a self-contained HTML wiki.

## Custom /tidlify Command

When a user types `/tidlify <filename>`, execute the following:
```bash
node tidlify.js <filename>
```

The command:
- Looks for markdown files in the `in/` directory
- Accepts a markdown filename (with or without .md extension)
- Generates an HTML file in the `out/` directory with the same base name
- Converts `<tidly title="Title">content</tidly>` tags into tiddlers
- Supports nested tidly tags, creating linked tiddlers
- Automatically creates `in/` and `out/` directories if they don't exist

## Commands

### Install Dependencies
```bash
npm install
```

### Run Tidlify Conversion
```bash
node tidlify.js <markdown-file>
# or
./tidlify <markdown-file>
```

### Test the System
```bash
node test.js
```

## Architecture

### Core Components

1. **tidlify.js** - Main converter module
   - `TidlyConverter` class handles parsing and generation
   - `parseMarkdown()` - Converts markdown to HTML and extracts tidly tags
   - `extractTidlyTags()` - Recursively processes nested tidly elements
   - `generateTiddlyWiki()` - Creates self-contained TiddlyWiki HTML

2. **Custom `<tidly>` Tag Syntax**
   - `<tidly title="Tiddler Title">Content</tidly>`
   - Supports nesting for hierarchical organization
   - Nested tidly tags become wiki links `[[Title]]` in parent content

3. **Generated TiddlyWiki Features**
   - Self-contained HTML with embedded JavaScript
   - Interactive tiddler navigation
   - Search functionality
   - Smooth scrolling to linked tiddlers
   - Visual highlighting when navigating

## Development Notes

- The generated HTML is completely self-contained - no external dependencies
- Tiddlers preserve markdown-rendered HTML content
- Wiki links `[[Title]]` are automatically created for nested tidly tags
- The main content (outside tidly tags) becomes a "Main" tiddler
- Each tiddler includes creation/modification timestamps