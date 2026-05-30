const fs = require('fs');
const path = require('path');
const filePath = path.join(__dirname, '../help/_includes/layout.njk');
let content = fs.readFileSync(filePath, 'utf8');

const startMarker = '/* START_OF_CLEANUP */';
const endMarker = '/* END_OF_CLEANUP */';

const startIndex = content.indexOf(startMarker);
const endIndex = content.indexOf(endMarker) + endMarker.length;

if (startIndex !== -1 && endIndex !== -1) {
    const newLogic = `
        window.showPreview = async function(version) {
            currentVersion = version;
            currentTab = 'schema';
            
            const modal = document.getElementById('previewModal');
            const title = document.getElementById('previewTitle');
            
            if (!modal || !title) return;

            title.innerText = "v" + version + " Reference";
            modal.classList.add('open');
            document.body.style.overflow = 'hidden';
            
            await updatePreviewContent();
        };

        window.switchTab = async function(tab) {
            currentTab = tab;
            await updatePreviewContent();
        };

        async function updatePreviewContent() {
            const code = document.getElementById('previewCode');
            const tabSchema = document.getElementById('tab-schema');
            const tabExample = document.getElementById('tab-example');

            tabSchema.classList.toggle('active', currentTab === 'schema');
            tabExample.classList.toggle('active', currentTab === 'example');

            code.innerText = 'Loading...';

            try {
                if (!dataCache[currentTab][currentVersion]) {
                    const path = currentTab === 'schema' 
                        ? \`/schemas/\${currentVersion}.json\`
                        : \`/sample-data.json\`;
                    
                    const response = await fetch(path);
                    if (!response.ok) throw new Error('File not found');
                    const text = await response.text();
                    dataCache[currentTab][currentVersion] = text;
                }
                code.innerText = dataCache[currentTab][currentVersion];
            } catch (err) {
                code.innerText = currentTab === 'schema' 
                    ? \`Schema definition for \${currentVersion} not available in /schemas/ directory.\`
                    : \`Sample data not available in /sample-data.json.\`;
            }
        }

        window.closePreview = function() {
            const modal = document.getElementById('previewModal');
            if (modal) {
                modal.classList.remove('open');
            }
            document.body.style.overflow = 'auto';
        };
    `;
    content = content.substring(0, startIndex) + newLogic + content.substring(endIndex);
    fs.writeFileSync(filePath, content);
    console.log('Successfully refactored layout.njk');
} else {
    console.log('Markers not found');
}
