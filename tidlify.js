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
.tiddler-content h1, .tiddler-content h2, .tiddler-content h3, .tiddler-content h4, .tiddler-content h5, .tiddler-content h6 { margin-top: 0; margin-bottom: 0; font-weight: bold; }
.tiddler-content h1 { font-size: 1.5em; }
.tiddler-content h2 { font-size: 1.3em; }
.tiddler-content h3 { font-size: 1.2em; }
.tiddler-content h4 { font-size: 1.1em; }
.tiddler-content h5 { font-size: 1.05em; }
.tiddler-content h6 { font-size: 1em; }
.tiddler-content p { margin-top: 0; margin-bottom: 0; }
.tiddler-content ul, .tiddler-content ol { margin-top: 6px; margin-bottom: 6px; padding-left: 20px; }
.tiddler-content li { margin-bottom: 2px; }
.tiddler-link { color: #4CAF50; text-decoration: underline; cursor: pointer; }
.header { background: #4CAF50; color: white; padding: 20px; margin: -20px -20px 20px -20px; }
.search-box { width: 100%; padding: 10px; font-size: 16px; border: 1px solid #ddd; border-radius: 4px; margin-bottom: 20px; }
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

/* Popup Overlay Styles */
.tiddler-popup {
  position: absolute;
  background: white;
  border: 2px solid #4CAF50;
  border-radius: 8px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15), 0 4px 10px rgba(0, 0, 0, 0.1);
  padding: 15px;
  max-width: 400px;
  max-height: 300px;
  overflow-y: auto;
  z-index: 10000;
  display: none;
  opacity: 0;
  transform: translateY(-10px);
  transition: all 0.2s ease-in-out;
  font-family: Arial, sans-serif;
  line-height: 1.4;
}

.tiddler-popup.show {
  display: block;
  opacity: 1;
  transform: translateY(0);
}

.tiddler-popup-title {
  font-size: 1.2em;
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
  border-bottom: 2px solid #4CAF50;
  padding-bottom: 4px;
}

.tiddler-popup-content {
  color: #555;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.tiddler-popup-content h1, .tiddler-popup-content h2, .tiddler-popup-content h3,
.tiddler-popup-content h4, .tiddler-popup-content h5, .tiddler-popup-content h6 {
  margin-top: 0;
  margin-bottom: 4px;
  font-weight: bold;
}

.tiddler-popup-content h1 { font-size: 1.3em; }
.tiddler-popup-content h2 { font-size: 1.2em; }
.tiddler-popup-content h3 { font-size: 1.1em; }
.tiddler-popup-content h4, .tiddler-popup-content h5, .tiddler-popup-content h6 { font-size: 1em; }

.tiddler-popup-content p { margin-top: 0; margin-bottom: 4px; }
.tiddler-popup-content ul, .tiddler-popup-content ol {
  margin-top: 4px;
  margin-bottom: 4px;
  padding-left: 16px;
}
.tiddler-popup-content li { margin-bottom: 1px; }

.tiddler-link.popup-active {
  background-color: rgba(76, 175, 80, 0.1);
  border-radius: 3px;
  padding: 1px 3px;
}

/* Mobile responsiveness for popups */
@media (max-width: 768px) {
  .tiddler-popup {
    max-width: 90vw;
    max-height: 50vh;
    font-size: 14px;
  }
  
  .tiddler-popup-title {
    font-size: 1.1em;
  }
}

@media (max-width: 480px) {
  .tiddler-popup {
    max-width: 95vw;
    max-height: 60vh;
    padding: 12px;
    font-size: 13px;
  }
  
  .tiddler-popup-title {
    font-size: 1em;
    margin-bottom: 6px;
  }
}

/* Touch device indicators */
.tiddler-link {
  position: relative;
}

@media (hover: none) and (pointer: coarse) {
  .tiddler-link::after {
    content: " 👆";
    font-size: 0.8em;
    opacity: 0.6;
  }
}

/* Search results styling */
.search-result {
  background: white;
  border: 1px solid #ddd;
  border-radius: 5px;
  padding: 10px;
  margin-bottom: 10px;
}

.search-result strong {
  color: #333;
}

/* Main content styling */
#main-content {
  background: white;
  border: 1px solid #ddd;
  border-radius: 5px;
  padding: 15px;
  margin-bottom: 15px;
  color: #555;
  line-height: 1.4;
}

#main-content h1, #main-content h2, #main-content h3,
#main-content h4, #main-content h5, #main-content h6 {
  margin-top: 0;
  margin-bottom: 10px;
  font-weight: bold;
  color: #333;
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
<div style="display:none;">
${tiddlerDivs}
</div>
<script>
const tiddlersData = [];
let currentPopup = null;
let hoverTimer = null;
let isTouch = false;

// Feature detection for touch devices
function detectTouch() {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0 || navigator.msMaxTouchPoints > 0;
}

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
    setupPopupHandlers();
}

function renderMainContent() {
    const container = document.getElementById('main-content');
    const mainTiddler = tiddlersData.find(t => t.title === 'Main');
    
    if (mainTiddler) {
        container.innerHTML = parseTiddlerLinks(mainTiddler.content);
    }
}

function parseTiddlerLinks(content) {
    return content.replace(/\\[\\[([^\\]]+)\\]\\]/g, (match, title) => {
        return '<span class="tiddler-link" data-tiddler="' + title + '">' + title + '</span>';
    });
}

function setupPopupHandlers() {
    isTouch = detectTouch();
    
    // Use event delegation for better performance
    document.addEventListener('mouseenter', handleMouseEnter, true);
    document.addEventListener('mouseleave', handleMouseLeave, true);
    document.addEventListener('click', handleClick, true);
    document.addEventListener('keydown', handleKeydown);
    
    // Handle window resize for repositioning
    window.addEventListener('resize', debounce(repositionCurrentPopup, 100));
}

function handleMouseEnter(e) {
    if (isTouch) return; // Skip hover on touch devices
    
    const link = e.target.closest('.tiddler-link');
    if (!link) return;
    
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => {
        showPopup(link);
    }, 300); // 300ms hover delay
}

function handleMouseLeave(e) {
    if (isTouch) return;
    
    const link = e.target.closest('.tiddler-link');
    if (!link) return;
    
    clearTimeout(hoverTimer);
    
    // Check if mouse is moving to popup
    setTimeout(() => {
        if (currentPopup && !currentPopup.matches(':hover') && !link.matches(':hover')) {
            hidePopup();
        }
    }, 100);
}

function handleClick(e) {
    const link = e.target.closest('.tiddler-link');
    
    if (link) {
        e.preventDefault();
        e.stopPropagation();
        
        if (isTouch) {
            // Toggle popup on touch devices
            if (currentPopup && currentPopup.dataset.tiddler === link.dataset.tiddler) {
                hidePopup();
            } else {
                showPopup(link);
            }
        } else {
            // On desktop, click shows persistent popup
            showPopup(link, true);
        }
        return;
    }
    
    // Click outside closes popup
    if (currentPopup && !e.target.closest('.tiddler-popup')) {
        hidePopup();
    }
}

function handleKeydown(e) {
    if (e.key === 'Escape' && currentPopup) {
        hidePopup();
    }
}

function showPopup(linkElement, persistent = false) {
    const tiddlerTitle = linkElement.dataset.tiddler;
    const tiddler = tiddlersData.find(t => t.title === tiddlerTitle);
    
    if (!tiddler) return;
    
    // Remove existing popup
    hidePopup();
    
    // Create popup element
    const popup = document.createElement('div');
    popup.className = 'tiddler-popup';
    popup.dataset.tiddler = tiddlerTitle;
    popup.setAttribute('role', 'tooltip');
    popup.setAttribute('aria-live', 'polite');
    
    const title = document.createElement('div');
    title.className = 'tiddler-popup-title';
    title.textContent = tiddler.title;
    
    const content = document.createElement('div');
    content.className = 'tiddler-popup-content';
    content.innerHTML = parseTiddlerLinks(tiddler.content);
    
    popup.appendChild(title);
    popup.appendChild(content);
    document.body.appendChild(popup);
    
    // Position popup
    positionPopup(popup, linkElement);
    
    // Show popup with animation
    requestAnimationFrame(() => {
        popup.classList.add('show');
    });
    
    // Add active state to link
    linkElement.classList.add('popup-active');
    
    currentPopup = popup;
    
    // Auto-hide for hover (not persistent)
    if (!persistent && !isTouch) {
        popup.addEventListener('mouseenter', () => clearTimeout(hoverTimer));
        popup.addEventListener('mouseleave', () => {
            setTimeout(() => {
                if (!linkElement.matches(':hover')) {
                    hidePopup();
                }
            }, 100);
        });
    }
}

function positionPopup(popup, linkElement) {
    const linkRect = linkElement.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    
    // Initial positioning below the link
    let top = linkRect.bottom + window.scrollY + 8;
    let left = linkRect.left + window.scrollX;
    
    // Temporarily show popup to measure dimensions
    popup.style.visibility = 'hidden';
    popup.style.display = 'block';
    const popupRect = popup.getBoundingClientRect();
    popup.style.display = 'none';
    popup.style.visibility = 'visible';
    
    // Adjust horizontal position if popup would overflow right edge
    if (left + popupRect.width > viewportWidth - 20) {
        left = viewportWidth - popupRect.width - 20;
    }
    
    // Adjust horizontal position if popup would overflow left edge
    if (left < 20) {
        left = 20;
    }
    
    // Adjust vertical position if popup would overflow bottom edge
    if (top + popupRect.height > viewportHeight + window.scrollY - 20) {
        // Position above the link instead
        top = linkRect.top + window.scrollY - popupRect.height - 8;
        
        // If still overflowing top, position within viewport
        if (top < window.scrollY + 20) {
            top = window.scrollY + 20;
        }
    }
    
    popup.style.left = left + 'px';
    popup.style.top = top + 'px';
}

function hidePopup() {
    if (currentPopup) {
        // Remove active state from link
        const activeLink = document.querySelector('.tiddler-link.popup-active');
        if (activeLink) {
            activeLink.classList.remove('popup-active');
        }
        
        currentPopup.classList.remove('show');
        setTimeout(() => {
            if (currentPopup && currentPopup.parentNode) {
                currentPopup.parentNode.removeChild(currentPopup);
            }
            currentPopup = null;
        }, 200);
    }
    
    clearTimeout(hoverTimer);
}

function repositionCurrentPopup() {
    if (currentPopup) {
        const activeLink = document.querySelector('.tiddler-link.popup-active');
        if (activeLink) {
            positionPopup(currentPopup, activeLink);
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