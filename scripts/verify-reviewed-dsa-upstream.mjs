import fs from 'node:fs';
import {verifyUpstreamSignals} from './lib/reviewed-dsa-intake.mjs';
if(process.argv.length!==4)throw new Error('usage: node scripts/verify-reviewed-dsa-upstream.mjs REGISTRY_JSON UPDATES_JSON');
console.log(JSON.stringify(verifyUpstreamSignals(fs.readFileSync('pilot-data/reviewed-dsa-intake-2026-12-26.json'),fs.readFileSync(process.argv[2]),fs.readFileSync(process.argv[3])),null,2));
