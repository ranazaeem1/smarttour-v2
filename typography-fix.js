const fs = require('fs');
const path = require('path');

const walk = (dir, filelist = []) => {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filepath = path.join(dir, file);
    if (fs.statSync(filepath).isDirectory()) {
      walk(filepath, filelist);
    } else if (filepath.endsWith('.tsx') || filepath.endsWith('.jsx')) {
      filelist.push(filepath);
    }
  }
  return filelist;
};

const directories = ['app', 'components'];
let allFiles = [];
for (const dir of directories) {
  const fullPath = path.join(__dirname, dir);
  if (fs.existsSync(fullPath)) {
    allFiles = walk(fullPath, allFiles);
  }
}

let modifiedCount = 0;

for (const file of allFiles) {
  let originalContent = fs.readFileSync(file, 'utf8');
  let content = originalContent;

  // Skip files that were already perfected
  if (file.endsWith('app\\page.tsx') || file.endsWith('app/page.tsx') || 
      file.endsWith('components\\Footer.tsx') || file.endsWith('components/Footer.tsx')) {
    continue;
  }

  content = content.replace(/\bitalic\b/g, '');
  content = content.replace(/\bfont-black\b/g, 'font-bold');
  content = content.replace(/\bfont-extrabold\b/g, 'font-bold');
  content = content.replace(/\btracking-tighter\b/g, 'tracking-tight');
  
  content = content.replace(/\btracking-\[0\.2em\]\b/g, 'tracking-wide');
  content = content.replace(/\btracking-\[0\.3em\]\b/g, 'tracking-wider');
  content = content.replace(/\btracking-\[0\.16em\]\b/g, 'tracking-wide');
  content = content.replace(/\btracking-\[0\.15em\]\b/g, 'tracking-wide');
  content = content.replace(/\btracking-\[0\.1em\]\b/g, 'tracking-wider');

  content = content.replace(/\btext-\[9px\]\b/g, 'text-xs');
  content = content.replace(/\btext-\[10px\]\b/g, 'text-xs');
  content = content.replace(/\btext-\[11px\]\b/g, 'text-xs');

  // Size capping for headings
  content = content.replace(/\btext-7xl\b/g, 'text-5xl');
  content = content.replace(/\btext-8xl\b/g, 'text-5xl');
  content = content.replace(/\btext-6xl\b/g, 'text-5xl');
  content = content.replace(/text-5xl sm:text-6xl md:text-7xl/g, 'text-3xl md:text-4xl lg:text-5xl');
  content = content.replace(/text-4xl sm:text-5xl md:text-6xl/g, 'text-2xl md:text-3xl lg:text-4xl');

  // Clean up double spaces in classNames left by regex removal
  content = content.replace(/className="([^"]+)"/g, (match, p1) => {
    return `className="${p1.replace(/\s+/g, ' ').trim()}"`;
  });

  if (content !== originalContent) {
    fs.writeFileSync(file, content, 'utf8');
    modifiedCount++;
  }
}

console.log(`Successfully checked ${allFiles.length} files. Modified ${modifiedCount} files.`);
