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
:root {
    --behodler-primary: #9A76FF;
    --behodler-dark-bg: #18152a;
    --behodler-darker-bg: #1a172a;
    --behodler-light-purple: #EEE9FD;
    --behodler-muted-purple: #9A8BB0;
    --behodler-white: #ffffff;
    --behodler-border: rgba(154, 118, 255, 0.2);
    --behodler-hover: rgba(154, 118, 255, 0.1);
}

body { 
    font-family: Arial, sans-serif; 
    margin: 20px; 
    background: var(--behodler-dark-bg);
    color: var(--behodler-light-purple);
}

.tiddler { 
    background: var(--behodler-darker-bg); 
    border: 1px solid var(--behodler-border); 
    border-radius: 8px; 
    padding: 20px; 
    margin-bottom: 15px;
    box-shadow: 0 2px 10px rgba(154, 118, 255, 0.1);
}

.tiddler-title { 
    font-size: 1.5em; 
    font-weight: bold; 
    color: var(--behodler-primary); 
    margin-bottom: 10px; 
    border-bottom: 2px solid var(--behodler-primary); 
    padding-bottom: 5px; 
}

.tiddler-content { 
    color: var(--behodler-light-purple); 
    line-height: 1.4; 
    white-space: pre-wrap; 
    word-wrap: break-word; 
}

.tiddler-content h1, .tiddler-content h2, .tiddler-content h3, .tiddler-content h4, .tiddler-content h5, .tiddler-content h6 { 
    margin-top: 0; 
    margin-bottom: 0; 
    font-weight: bold; 
    color: var(--behodler-primary);
}
.tiddler-content h1 { font-size: 1.5em; }
.tiddler-content h2 { font-size: 1.3em; }
.tiddler-content h3 { font-size: 1.2em; }
.tiddler-content h4 { font-size: 1.1em; }
.tiddler-content h5 { font-size: 1.05em; }
.tiddler-content h6 { font-size: 1em; }
.tiddler-content p { margin-top: 0; margin-bottom: 0; }
.tiddler-content ul, .tiddler-content ol { margin-top: 6px; margin-bottom: 6px; padding-left: 20px; }
.tiddler-content li { margin-bottom: 2px; }

.tiddler-link { 
    color: var(--behodler-primary); 
    text-decoration: none; 
    cursor: pointer;
    padding: 2px 4px;
    border-radius: 3px;
    transition: all 0.2s ease;
}

.tiddler-link:hover {
    background: var(--behodler-hover);
    color: var(--behodler-light-purple);
}

.header { 
    background: linear-gradient(135deg, var(--behodler-primary) 0%, var(--behodler-muted-purple) 100%);
    color: var(--behodler-white); 
    padding: 30px 20px; 
    margin: -20px -20px 30px -20px;
    box-shadow: 0 4px 20px rgba(154, 118, 255, 0.3);
}

.search-box { 
    width: 100%; 
    padding: 12px; 
    font-size: 16px; 
    border: 1px solid var(--behodler-border); 
    border-radius: 8px; 
    margin-bottom: 20px;
    background: var(--behodler-darker-bg);
    color: var(--behodler-light-purple);
    transition: all 0.3s ease;
}

.search-box:focus {
    outline: none;
    border-color: var(--behodler-primary);
    box-shadow: 0 0 0 3px rgba(154, 118, 255, 0.1);
}

.search-box::placeholder {
    color: var(--behodler-muted-purple);
}

/* Responsive design for mobile and tablet */
@media (max-width: 768px) {
  body { margin: 10px; }
  .header { padding: 15px; margin: -10px -10px 15px -10px; }
  .tiddler { padding: 0; margin-bottom: 0; }
  .tiddler-title { font-size: 1.3em; margin-bottom: 0; }
  .tiddler-content h1 { font-size: 1.3em; }
  .tiddler-content h2 { font-size: 1.2em; }
  .tiddler-content h3 { font-size: 1.15em; }
  .tiddler-content h4, .tiddler-content h5, .tiddler-content h6 { font-size: 1.05em; }
}
@media (max-width: 480px) {
  body { margin: 8px; }
  .header { padding: 0; margin: -8px -8px 0 -8px; }
  .tiddler { padding: 10px; margin-bottom: 10px; }
  .tiddler-title { font-size: 1.2em; margin-bottom: 6px; }
  .search-box { font-size: 14px; padding: 8px; }
}

/* Back navigation styles */
.back-nav {
  display: inline-flex;
  align-items: center;
  color: var(--behodler-primary);
  text-decoration: none;
  font-size: 0.9em;
  margin-bottom: 10px;
  padding: 6px 12px;
  border: 1px solid var(--behodler-primary);
  border-radius: 6px;
  background: var(--behodler-hover);
  cursor: pointer;
  transition: all 0.2s ease;
}

.back-nav:hover {
  background: rgba(154, 118, 255, 0.2);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(154, 118, 255, 0.3);
}

.back-nav:active {
  transform: translateY(0);
}

.back-nav-arrow {
  font-size: 1.1em;
  margin-right: 4px;
}

/* Tiddler section styles */
.tiddler-section {
  scroll-margin-top: 20px;
}

/* Highlight active link */
.tiddler-link.active {
  background-color: rgba(154, 118, 255, 0.2);
  border-radius: 3px;
  padding: 1px 3px;
  color: var(--behodler-white);
}

/* Search results styling */
.search-result {
  background: var(--behodler-darker-bg);
  border: 1px solid var(--behodler-border);
  border-radius: 8px;
  padding: 10px;
  margin-bottom: 10px;
}

.search-result strong {
  color: var(--behodler-primary);
}

/* Main content styling */
#main-content {
  background: var(--behodler-darker-bg);
  border: 1px solid var(--behodler-border);
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 15px;
  color: var(--behodler-light-purple);
  line-height: 1.4;
  box-shadow: 0 2px 10px rgba(154, 118, 255, 0.1);
}

#main-content h1, #main-content h2, #main-content h3,
#main-content h4, #main-content h5, #main-content h6 {
  margin-top: 0;
  margin-bottom: 10px;
  font-weight: bold;
  color: var(--behodler-primary);
}

#main-content h1 { font-size: 1.5em; }
#main-content h2 { font-size: 1.3em; }
#main-content h3 { font-size: 1.2em; }
#main-content h4 { font-size: 1.1em; }
#main-content h5 { font-size: 1.05em; }
#main-content h6 { font-size: 1em; }

#main-content p { margin-top: 0; margin-bottom: 10px; }
#main-content ul, #main-content ol {
  margin-top: 6px;
  margin-bottom: 6px;
  padding-left: 20px;
}
#main-content li { margin-bottom: 2px; }
</style>
</head>
<body>
<div class="header">
<h1>${originalTitle}</h1>
</div>
<input type="text" class="search-box" placeholder="Search tiddlers..." onkeyup="searchTiddlers(this.value)">
<div id="main-content"></div>
<div id="tiddler-sections"></div>
<div style="display:none;">
${tiddlerDivs}
</div>
<script>
const tiddlersData = [];
const navigationHistory = [];

// Navigation memory to track where users came from
let currentSourceElement = null;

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
    
    renderMainContent();
    setupNavigationHandlers();
}

function renderMainContent() {
    const container = document.getElementById('main-content');
    const mainTiddler = tiddlersData.find(t => t.title === 'Main');
    
    if (mainTiddler) {
        container.innerHTML = parseTiddlerLinks(mainTiddler.content);
    }
    
    // Render all tiddler sections
    renderTiddlerSections();
}

function renderTiddlerSections() {
    const container = document.getElementById('tiddler-sections');
    const otherTiddlers = tiddlersData.filter(t => t.title !== 'Main');
    
    const sections = otherTiddlers.map(tiddler => {
        return '<div class="tiddler tiddler-section" id="tiddler-' + encodeURIComponent(tiddler.title) + '">' +
            '<div class="back-nav" data-action="back" style="display: none;">' +
                '<span class="back-nav-arrow">↑</span>' +
                '<span>Back</span>' +
            '</div>' +
            '<div class="tiddler-title">' + escapeHtml(tiddler.title) + '</div>' +
            '<div class="tiddler-content">' + parseTiddlerLinks(tiddler.content) + '</div>' +
        '</div>';
    }).join('');
    
    container.innerHTML = sections;
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

function parseTiddlerLinks(content) {
    return content.replace(/\\[\\[([^\\]]+)\\]\\]/g, (match, title) => {
        return '<span class="tiddler-link" data-tiddler="' + title + '">' + title + '</span>';
    });
}

function setupNavigationHandlers() {
    // Use event delegation for tiddler links
    document.addEventListener('click', handleTiddlerClick);
    
    // Handle back navigation
    document.addEventListener('click', handleBackNavigation);
}

function handleTiddlerClick(e) {
    const link = e.target.closest('.tiddler-link');
    
    if (link) {
        const tiddlerTitle = link.dataset.tiddler;
        const tiddlerElement = document.getElementById('tiddler-' + encodeURIComponent(tiddlerTitle));
        
        if (tiddlerElement) {
            // Store the source element for back navigation
            currentSourceElement = link;
            
            // Remove active class from all links
            document.querySelectorAll('.tiddler-link.active').forEach(l => l.classList.remove('active'));
            
            // Add active class to current link
            link.classList.add('active');
            
            // Show back navigation in the target tiddler
            const backNav = tiddlerElement.querySelector('.back-nav');
            if (backNav) {
                backNav.style.display = 'inline-flex';
            }
            
            // Smooth scroll to tiddler
            tiddlerElement.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            
            // Add to navigation history
            navigationHistory.push({
                sourceElement: link,
                targetElement: tiddlerElement,
                timestamp: Date.now()
            });
        }
    }
}

function handleBackNavigation(e) {
    if (e.target.closest('.back-nav')) {
        e.preventDefault();
        
        if (currentSourceElement) {
            // Remove active class from current link
            document.querySelectorAll('.tiddler-link.active').forEach(l => l.classList.remove('active'));
            
            // Hide all back navigation buttons
            document.querySelectorAll('.back-nav').forEach(nav => {
                nav.style.display = 'none';
            });
            
            // Smooth scroll back to source element
            currentSourceElement.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
            
            // Brief highlight of the source element
            currentSourceElement.classList.add('active');
            setTimeout(() => {
                if (currentSourceElement) {
                    currentSourceElement.classList.remove('active');
                }
            }, 2000);
            
            // Update navigation history
            if (navigationHistory.length > 0) {
                navigationHistory.pop();
                currentSourceElement = navigationHistory.length > 0 ? 
                    navigationHistory[navigationHistory.length - 1].sourceElement : null;
            } else {
                currentSourceElement = null;
            }
        }
    }
}

function searchTiddlers(query) {
    const filtered = tiddlersData.filter(tiddler => 
        tiddler.title.toLowerCase().includes(query.toLowerCase()) ||
        tiddler.content.toLowerCase().includes(query.toLowerCase())
    );
    
    // For search, show a simplified list
    const container = document.getElementById('main-content');
    if (query.trim() === '') {
        renderMainContent();
        return;
    }
    
    container.innerHTML = '<h3>Search Results:</h3>' + 
        filtered.map(tiddler => 
            '<div class="search-result">' +
            '<strong>' + tiddler.title + '</strong><br>' +
            '<span class="tiddler-link" data-tiddler="' + tiddler.title + '">' +
            'View Details' +
            '</span></div>'
        ).join('');
}

// Utility function for debouncing
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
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