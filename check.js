import fs from 'fs';

const content = fs.readFileSync('src/App.tsx', 'utf-8');
const lines = content.split('\n');

let missingT = 0;
let usingT = 0;

console.log("Checking how `t` is used...");
