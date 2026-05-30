import fs from 'fs';
const content = fs.readFileSync('src/App.tsx', 'utf8');
const initialNodesMatch = content.match(/const INITIAL_NODES: Node\[\] = (\[[\s\S]*?\]);\n/);
if (initialNodesMatch) {
  let nodesArrayString = initialNodesMatch[1];
  // naive check since eval might fail on typescript enums like NodeStatus.IDLE
  const blocks = nodesArrayString.split("id: '");
  blocks.shift();
  blocks.forEach(b => {
      const idMatch = b.match(/(.*?)'/);
      const codeMatch = b.match(/code: '(.*?)'/);
      const hasAudioFile = /audioFile: '(?!None)[^']+/.test(b);
      const hasAudioFileLength = /audioFileLength: \d+/.test(b);
      
      if (hasAudioFile && !hasAudioFileLength) {
          console.log(`Node ${codeMatch?.[1]} (id: ${idMatch?.[1]}) missing audioFileLength`);
      }
  });
}
