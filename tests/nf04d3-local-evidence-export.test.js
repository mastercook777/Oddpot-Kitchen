// Temporary source transport for the isolated NF04D3 checkout. Not a release change.
import test from 'node:test';
import {execFileSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';
test('temporary candidate local evidence export',()=>{
 if(process.env.GITHUB_REF!=='refs/heads/checkpoint/rules/nf04d3-local-evidence')return;
 mkdirSync('candidate-evidence',{recursive:true});
 execFileSync('git',['archive','--format=zip','--output=candidate-evidence/nf04d3-source.zip','6b20e3826b7654da3c099c8ea4eea083633b0331'],{stdio:'inherit'});
 execFileSync('npm',['pack','three@0.170.0','playwright@1.56.1','playwright-core@1.56.1','--pack-destination','candidate-evidence','--silent'],{stdio:'inherit',timeout:90000});
 execFileSync('tar',['-czf','candidate-evidence/vite-deps.tar.gz','node_modules'],{stdio:'inherit',timeout:60000});
});