#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { marked } = require('marked');
const cheerio = require('cheerio');

class TidlyConverter {
    constructor() {
        this.tiddlers = [];
    }

    parseMarkdown(markdown) {
        const html = marked(markdown);
        const $ = cheerio.load(html, { xmlMode: false, decodeEntities: false });
        
        this.extractTidlyTags($, $.root());
        
        const mainContent = $.html();
        if (mainContent.trim() && !mainContent.match(/^<tidly[\s\S]*<\/tidly>$/)) {
            this.tiddlers.unshift({
                title: 'Main',
                content: mainContent
            });
        }
        
        return this.tiddlers;
    }

    extractTidlyTags($, element) {
        const self = this;
        
        $(element).find('tidly').each(function() {
            const $tidly = $(this);
            const title = $tidly.attr('title') || 'Untitled';
            const content = $tidly.html() || '';
            
            self.extractTidlyTags($, $tidly);
            
            const cleanContent = content.replace(/<tidly[^>]*>[\s\S]*?<\/tidly>/g, (match) => {
                const innerTitle = match.match(/title="([^"]*)"/);
                if (innerTitle) {
                    return `[[${innerTitle[1]}]]`;
                }
                return '';
            });
            
            self.tiddlers.push({
                title: title,
                content: cleanContent
            });
            
            $tidly.replaceWith(`[[${title}]]`);
        });
    }

    generateTiddlyWiki(tiddlers, originalTitle) {
        const tiddlerDivs = tiddlers.map(tiddler => {
            const created = new Date().toISOString().replace(/[-:]/g, '').replace('T', '').split('.')[0] + '000';
            
            return `<div created="${created}" modified="${created}" tags="" title="${this.escapeHtml(tiddler.title)}">
<pre>${this.escapeHtml(tiddler.content)}</pre>
</div>`;
        }).join('\n');

        return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${originalTitle}</title>
<style>
body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
.tiddler { background: white; border: 1px solid #ddd; border-radius: 5px; padding: 15px; margin-bottom: 15px; }
.tiddler-title { font-size: 1.5em; font-weight: bold; color: #333; margin-bottom: 10px; border-bottom: 2px solid #4CAF50; padding-bottom: 5px; }
.tiddler-content { color: #555; line-height: 1.4; white-space: pre-wrap; word-wrap: break-word; }
.tiddler-content h1, .tiddler-content h2, .tiddler-content h3, .tiddler-content h4, .tiddler-content h5, .tiddler-content h6 { margin-top: 8px; margin-bottom: 8px; font-weight: bold; }
.tiddler-content h1 { font-size: 1.5em; }
.tiddler-content h2 { font-size: 1.3em; }
.tiddler-content h3 { font-size: 1.2em; }
.tiddler-content h4 { font-size: 1.1em; }
.tiddler-content h5 { font-size: 1.05em; }
.tiddler-content h6 { font-size: 1em; }
.tiddler-content p { margin-top: 4px; margin-bottom: 4px; }
.tiddler-content ul, .tiddler-content ol { margin-top: 6px; margin-bottom: 6px; padding-left: 20px; }
.tiddler-content li { margin-bottom: 2px; }
.tiddler-link { color: #4CAF50; text-decoration: underline; cursor: pointer; }
.header { background: #4CAF50; color: white; padding: 20px; margin: -20px -20px 20px -20px; }
.search-box { width: 100%; padding: 10px; font-size: 16px; border: 1px solid #ddd; border-radius: 4px; margin-bottom: 20px; }
/* Responsive design for mobile and tablet */
@media (max-width: 768px) {
  body { margin: 10px; }
  .header { padding: 15px; margin: -10px -10px 15px -10px; }
  .tiddler { padding: 12px; margin-bottom: 12px; }
  .tiddler-title { font-size: 1.3em; margin-bottom: 8px; }
  .tiddler-content h1 { font-size: 1.3em; }
  .tiddler-content h2 { font-size: 1.2em; }
  .tiddler-content h3 { font-size: 1.15em; }
  .tiddler-content h4, .tiddler-content h5, .tiddler-content h6 { font-size: 1.05em; }
}
@media (max-width: 480px) {
  body { margin: 8px; }
  .header { padding: 12px; margin: -8px -8px 12px -8px; }
  .tiddler { padding: 10px; margin-bottom: 10px; }
  .tiddler-title { font-size: 1.2em; margin-bottom: 6px; }
  .search-box { font-size: 14px; padding: 8px; }
}
</style>
</head>
<body>
<div class="header">
<h1>${originalTitle}</h1>
</div>
<input type="text" class="search-box" placeholder="Search tiddlers..." onkeyup="searchTiddlers(this.value)">
<div id="tiddlers-container"></div>
<div style="display:none;">
${tiddlerDivs}
</div>
<script>
const tiddlersData = [];

function parseTiddlers() {
    const parser = new DOMParser();
    const doc = parser.parseFromString(document.documentElement.outerHTML, 'text/html');
    const divs = doc.querySelectorAll('div[title]');
    
    divs.forEach(div => {
        if (div.hasAttribute('title') && div.hasAttribute('created')) {
            const pre = div.querySelector('pre');
            tiddlersData.push({
                title: div.getAttribute('title'),
                content: pre ? pre.textContent : div.textContent,
                created: div.getAttribute('created'),
                modified: div.getAttribute('modified')
            });
        }
    });
    
    renderTiddlers(tiddlersData);
}

function renderTiddlers(tiddlers) {
    const container = document.getElementById('tiddlers-container');
    container.innerHTML = '';
    
    tiddlers.forEach(tiddler => {
        const tiddlerDiv = document.createElement('div');
        tiddlerDiv.className = 'tiddler';
        tiddlerDiv.dataset.title = tiddler.title;
        
        const titleDiv = document.createElement('div');
        titleDiv.className = 'tiddler-title';
        titleDiv.textContent = tiddler.title;
        
        const contentDiv = document.createElement('div');
        contentDiv.className = 'tiddler-content';
        contentDiv.innerHTML = parseTiddlerLinks(tiddler.content);
        
        tiddlerDiv.appendChild(titleDiv);
        tiddlerDiv.appendChild(contentDiv);
        container.appendChild(tiddlerDiv);
    });
}

function parseTiddlerLinks(content) {
    return content.replace(/\\[\\[([^\\]]+)\\]\\]/g, (match, title) => {
        return '<span class="tiddler-link" onclick="scrollToTiddler(\\'' + title + '\\')">' + title + '</span>';
    });
}

function scrollToTiddler(title) {
    const tiddler = document.querySelector('.tiddler[data-title="' + title + '"]');
    if (tiddler) {
        tiddler.scrollIntoView({ behavior: 'smooth', block: 'start' });
        tiddler.style.boxShadow = '0 0 10px #4CAF50';
        setTimeout(() => {
            tiddler.style.boxShadow = '';
        }, 2000);
    }
}

function searchTiddlers(query) {
    const filtered = tiddlersData.filter(tiddler => 
        tiddler.title.toLowerCase().includes(query.toLowerCase()) ||
        tiddler.content.toLowerCase().includes(query.toLowerCase())
    );
    renderTiddlers(filtered);
}

document.addEventListener('DOMContentLoaded', parseTiddlers);
</script>
</body>
</html>`;
    }

    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    convertFile(inputFile) {
        // Ensure input and output directories exist
        const inDir = path.join(process.cwd(), 'in');
        const outDir = path.join(process.cwd(), 'out');
        
        if (!fs.existsSync(inDir)) {
            fs.mkdirSync(inDir, { recursive: true });
        }
        if (!fs.existsSync(outDir)) {
            fs.mkdirSync(outDir, { recursive: true });
        }
        
        // Build full input path
        const fullInputPath = path.join(inDir, inputFile);
        
        // Build output path with .html extension
        const baseFileName = path.basename(inputFile, path.extname(inputFile));
        const outputFile = path.join(outDir, baseFileName + '.html');
        
        if (!fs.existsSync(fullInputPath)) {
            console.error(`Error: File '${fullInputPath}' not found.`);
            return false;
        }

        try {
            const markdown = fs.readFileSync(fullInputPath, 'utf8');
            this.tiddlers = [];
            const tiddlers = this.parseMarkdown(markdown);
            
            const baseTitle = path.basename(inputFile, path.extname(inputFile));
            const html = this.generateTiddlyWiki(tiddlers, baseTitle);
            
            fs.writeFileSync(outputFile, html);
            console.log(`Successfully converted '${fullInputPath}' to '${outputFile}'`);
            console.log(`Created ${tiddlers.length} tiddler(s)`);
            return true;
        } catch (error) {
            console.error(`Error converting file: ${error.message}`);
            return false;
        }
    }
}

function tidlify(markdownFile) {
    if (!markdownFile) {
        console.error('Usage: tidlify <markdown-file>');
        console.error('Example: tidlify article.md');
        return;
    }

    if (!markdownFile.endsWith('.md')) {
        markdownFile += '.md';
    }

    const converter = new TidlyConverter();
    converter.convertFile(markdownFile);
}

if (require.main === module) {
    const args = process.argv.slice(2);
    tidlify(args[0]);
}

module.exports = { TidlyConverter, tidlify };