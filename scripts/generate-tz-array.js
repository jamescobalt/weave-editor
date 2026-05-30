import fs from 'fs';

async function main() {
  try {
    const res = await fetch('https://raw.githubusercontent.com/dmfilipenko/timezones.json/master/timezones.json');
    const data = await res.json();
    
    const tzList = [];
    
    for (const entry of data) {
      if (!entry.utc || entry.utc.length === 0) continue;
      
      // Select the best IANA timezone identifier
      // We prioritize typical/friendly ones, e.g., containing slashes but not Etc/GMT
      let bestValue = entry.utc[0];
      
      // If America/New_York is in there, make sure to use it!
      if (entry.utc.includes('America/New_York')) {
        bestValue = 'America/New_York';
      } else {
        // Find first one that doesn't start with Etc/ if possible
        const cleanTz = entry.utc.find(t => !t.startsWith('Etc/'));
        if (cleanTz) {
          bestValue = cleanTz;
        }
      }
      
      tzList.push({
        value: bestValue,
        label: entry.text,
        offset: entry.offset
      });
    }
    
    // Sort by UTC offset ascending
    tzList.sort((a, b) => a.offset - b.offset);
    
    // Format as clear constant array
    const outputList = tzList.map(t => ({
      value: t.value,
      label: t.label
    }));
    
    console.log(JSON.stringify(outputList, null, 2));
    fs.writeFileSync('src/timezones.json', JSON.stringify(outputList, null, 2));
  } catch (err) {
    console.error('Error generating:', err);
  }
}

main();
