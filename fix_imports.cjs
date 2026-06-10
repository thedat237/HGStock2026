const fs = require('fs');

['src/App.tsx', 'src/pages/Dashboard.tsx', 'src/pages/ExploreView.tsx'].forEach(file => {
    let content = fs.readFileSync(file, 'utf-8');
    
    // Remove the explicitly added clsx block
    content = content.replace(/import { clsx, type ClassValue } from 'clsx';\nimport { twMerge } from 'tailwind-merge';/g, '');
    
    // Add 'cn' to the shared imports
    content = content.replace(/import { (.*?) } from '\.\.?\/shared';/, (match, p1) => {
        const imports = p1.split(', ').map(s => s.trim());
        if (!imports.includes('cn')) {
            imports.push('cn');
        }
        return `import { ${imports.join(', ')} } from '${file === 'src/App.tsx' ? './shared' : '../shared'}';`;
    });
    
    fs.writeFileSync(file, content);
});

console.log("Fixes applied");
