const fs = require('fs');

const content = fs.readFileSync('src/App.tsx', 'utf8');

const updatedContent = content.replace(/id: '([^']+)',([\s\S]*?)audioFile: '([^']+)',\n([\s\S]*?)routingType/g, (match, id, between1, audioFile, between2) => {
  if (audioFile !== 'None' && !between2.includes('audioFileLength:')) {
    const durationMatch = between1.match(/duration: (\d+),/);
    const duration = durationMatch ? durationMatch[1] : '15';
    // Append audioFileLength and audioFileLengths right before routingType
    return `id: '${id}',${between1}audioFile: '${audioFile}',\n${between2}audioFileLength: ${duration},\n    audioFileLengths: { "en-US": ${duration}, "es-419": ${duration} },\n    routingType`;
  }
  return match;
});

fs.writeFileSync('src/App.tsx', updatedContent);
console.log('Fixed missing audioFileLengths.');
