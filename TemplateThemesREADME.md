# Template Themes README

## How to Change the Theme Color

The TiddlyWiki template uses CSS variables for consistent theming. To change the purple color to another color without affecting anything else, you only need to modify a few lines in the template.

### Location

**File**: `tidlify.js`  
**Lines**: 73-81 (inside the CSS `<style>` section)

### Current Theme Variables

```css
:root {
    --behodler-primary: #9A76FF;  ← MAIN COLOR - CHANGE THIS!
    --behodler-dark-bg: #18152a;
    --behodler-darker-bg: #1a172a;
    --behodler-light-purple: #EEE9FD;
    --behodler-muted-purple: #9A8BB0;
    --behodler-white: #ffffff;
    --behodler-border: rgba(154, 118, 255, 0.2);  ← Uses RGB of main color
    --behodler-hover: rgba(154, 118, 255, 0.1);   ← Uses RGB of main color
}
```

### Steps to Change the Theme Color

1. **Change the primary color**:
   - Modify `--behodler-primary: #9A76FF;` to your desired color
   - Example: `--behodler-primary: #FF6B6B;` for red

2. **Update the rgba values**:
   - Convert your new color to RGB values
   - Update `--behodler-border: rgba(R, G, B, 0.2);`
   - Update `--behodler-hover: rgba(R, G, B, 0.1);`

3. **Optional - Adjust muted color**:
   - Change `--behodler-muted-purple` to a muted version of your new color
   - This is used for placeholder text and subtle accents

### Example Color Changes

#### Red Theme
```css
--behodler-primary: #FF6B6B;
--behodler-border: rgba(255, 107, 107, 0.2);
--behodler-hover: rgba(255, 107, 107, 0.1);
--behodler-muted-purple: #CC5555;
```

#### Teal Theme
```css
--behodler-primary: #4ECDC4;
--behodler-border: rgba(78, 205, 196, 0.2);
--behodler-hover: rgba(78, 205, 196, 0.1);
--behodler-muted-purple: #3BA099;
```

#### Blue Theme
```css
--behodler-primary: #3B82F6;
--behodler-border: rgba(59, 130, 246, 0.2);
--behodler-hover: rgba(59, 130, 246, 0.1);
--behodler-muted-purple: #6B91D6;
```

#### Green Theme
```css
--behodler-primary: #10B981;
--behodler-border: rgba(16, 185, 129, 0.2);
--behodler-hover: rgba(16, 185, 129, 0.1);
--behodler-muted-purple: #059862;
```

### RGB Conversion Helper

To convert hex colors to RGB:
1. Remove the # from your hex color
2. Split into pairs: RR GG BB
3. Convert each pair from hex to decimal:
   - Use an online converter or
   - In browser console: `parseInt("9A", 16)` → 154

Example: `#9A76FF` → `rgba(154, 118, 255, opacity)`

### Testing Your Changes

After modifying the colors:
1. Run `node tidlify.js test-navigation.md` to generate a new HTML file
2. Open the generated HTML in `out/test-navigation.html`
3. Verify the new color theme looks good in both light and dark sections

### Notes

- The entire interface will automatically update with your new color since all components reference these CSS variables
- The dark background colors (`--behodler-dark-bg` and `--behodler-darker-bg`) work well with most accent colors
- Keep contrast in mind - ensure your chosen color has good visibility against the dark background