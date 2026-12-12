import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_APK = path.resolve(
  'src-tauri/gen/android/app/build/outputs/apk/universal/release/app-universal-release.apk'
);
const apkPath = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_APK;

function adb(args, allowFail = false) {
  try {
    return execFileSync('adb', args, { encoding: 'utf8' });
  } catch (err) {
    if (allowFail) return (err.stdout || '') + (err.stderr || '');
    throw err;
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  adb(['start-server']);
  await sleep(2500);

  const devicesOut = adb(['devices']);
  const connected = devicesOut
    .split(/\r?\n/)
    .slice(1)
    .map((l) => l.trim())
    .filter((l) => l && /\tdevice$/.test(l));

  if (connected.length === 0) {
    const mdnsOut = adb(['mdns', 'services'], true);
    const match = mdnsOut
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find((l) => l.includes('_adb-tls-connect._tcp'));

    if (!match) {
      console.error('No mDNS _adb-tls-connect._tcp service found.');
      console.error('Make sure Wireless debugging is ON (and this Wi-Fi is paired once).');
      process.exit(2);
    }

    const parts = match.split(/\s+/);
    const target = parts[parts.length - 1];
    console.log(`Discovered ADB via mDNS: ${target}`);
    const connOut = adb(['connect', target], true);
    console.log(connOut.trim());
    if (!connOut.includes('connected to')) {
      process.exit(3);
    }
  } else {
    console.log(`Already connected: ${connected.join(', ')}`);
  }

  if (!fs.existsSync(apkPath)) {
    console.error(`APK not found: ${apkPath}`);
    process.exit(1);
  }

  console.log(`Installing ${apkPath}...`);
  const res = spawnSync('adb', ['install', '-r', apkPath], { stdio: 'inherit' });
  process.exit(res.status ?? 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
