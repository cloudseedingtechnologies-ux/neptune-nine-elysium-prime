const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');
html = html.replace('<script>', `<script>
      const originalConsoleError = console.error;
      console.error = function(...args) {
        document.getElementById('error-overlay').style.display = 'block';
        document.getElementById('error-overlay').innerText += 'CONSOLE.ERROR: ' + args.map(a => typeof a === 'object' && a ? (a.stack || JSON.stringify(a)) : String(a)).join(' ') + '\\n\\n';
        originalConsoleError.apply(console, args);
      };
`);
fs.writeFileSync('index.html', html);
