import fs from 'fs';

async function main() {
  try {
    const res = await fetch('https://raw.githubusercontent.com/dmfilipenko/timezones.json/master/timezones.json');
    const data = await res.json();
    console.log('Total entries:', data.length);
    console.log('Sample entries:', JSON.stringify(data.slice(0, 3), null, 2));
    
    // Process and generate the TZ list
    // Let's print out what a generated record would look like
  } catch (err) {
    console.error('Error fetching:', err);
  }
}

main();
