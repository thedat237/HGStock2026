const fs = require('fs');

let content = fs.readFileSync('src/App.tsx', 'utf-8');

// The imports at the top
const importsMatch = content.match(/^[\s\S]*?(?=\n\/\/ --- [A-Za-z ]+ ---|\nfunction cn|\nconst SidebarContext)/);
const importsCode = importsMatch[0];
// Ensure standard imports are captured. Let's just hardcode a good baseline of imports for the pages to avoid tricky parsing.

// We will find all top-level declarations to export them.
let declarations = [];
const exportRegex = /^(?:export )?(const|function|interface|type) ([a-zA-Z0-9_]+)/gm;
let match;
while ((match = exportRegex.exec(content)) !== null) {
    if (match[2] !== 'App') {
        declarations.push(match[2]);
    }
}

// Extract ExploreView
let exploreCode = "";
const exploreRegex = /const ExploreView = \(\) => {[\s\S]*?\n};\n/m;
const exMatch = content.match(exploreRegex);
if(exMatch) {
    exploreCode = exMatch[0];
    content = content.replace(exMatch[0], '');
}

// Extract Dashboard
let dashboardCode = "";
const dashboardRegex = /const Dashboard = \(\) => {[\s\S]*?\n};\n/m;
const dashMatch = content.match(dashboardRegex);
if(dashMatch) {
    dashboardCode = dashMatch[0];
    content = content.replace(dashMatch[0], '');
}

// Extract App
let appCode = "";
const appRegex = /export default function App\(\) {[\s\S]*?\n}/m;
const appMatch = content.match(appRegex);
if(appMatch) {
    appCode = appMatch[0];
    content = content.replace(appMatch[0], '');
}

// Now remaining content is just the shared stuff!
// But we need to make sure we don't duplicate imports. 
// Actually, let's just make 'shared.tsx' a fully valid file by keeping its original imports.
// And add 'export' to all top-level constructs.
let sharedCode = content;
sharedCode = sharedCode.replace(/^(const|function|interface|type) ([a-zA-Z0-9_]+)/gm, 'export $1 $2');

fs.writeFileSync('src/shared.tsx', sharedCode);

// Generate imports for the extracted files
const uniqueDecl = [...new Set(declarations)].filter(d => d !== 'ExploreView' && d !== 'Dashboard');
const sharedImports = `import { ${uniqueDecl.join(', ')} } from '../shared';\n`;

// But uniqueDecl might be too large and exceed line length or have collisions with react imports.
// Let's filter out standard hooks from uniqueDecl just in case.
const safeDecl = uniqueDecl.filter(d => !['useState', 'useMemo', 'useEffect', 'useRef', 'cn', 'Icons', 'BarChart', 'Tooltip'].includes(d));

const pageImports = importsCode + `\nimport { clsx, type ClassValue } from 'clsx';\nimport { twMerge } from 'tailwind-merge';\n` + `import { ${safeDecl.join(', ')} } from '../shared';\n`;

if (!fs.existsSync('src/pages')) {
    fs.mkdirSync('src/pages');
}

fs.writeFileSync('src/pages/ExploreView.tsx', pageImports + '\n' + exploreCode + '\nexport default ExploreView;');
fs.writeFileSync('src/pages/Dashboard.tsx', pageImports + '\n' + dashboardCode + '\nexport default Dashboard;');

// Reconstruct App.tsx
const newAppCode = importsCode + `
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { ${safeDecl.join(', ')} } from './shared';

import Dashboard from './pages/Dashboard';
import ExploreView from './pages/ExploreView';

` + appCode;

fs.writeFileSync('src/App.tsx', newAppCode);

console.log("Refactoring complete");
