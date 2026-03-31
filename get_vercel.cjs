const { execSync } = require('child_process');
try {
  const output = execSync('npx vercel ls', { encoding: 'utf-8', env: {...process.env, CI: 'true', FORCE_COLOR: '0'} });
  console.log(output);
} catch (e) {
  console.log(e.stdout);
}
