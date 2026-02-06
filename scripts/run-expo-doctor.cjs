const { spawn } = require("child_process");
const path = require("path");

const projectRoot = path.resolve(__dirname, "..");
const patchPath = path.resolve(__dirname, "expo-doctor-fetch-patch.cjs");

const existing = process.env.NODE_OPTIONS ? String(process.env.NODE_OPTIONS) : "";
const requireFlag = `--require ${patchPath}`;
const nodeOptions = existing.includes(patchPath) ? existing : `${existing} ${requireFlag}`.trim();

const isWin = process.platform === "win32";
const cmd = isWin ? "cmd.exe" : "npx";
const args = isWin
  ? ["/d", "/s", "/c", "npx", "expo-doctor@latest", ...process.argv.slice(2)]
  : ["expo-doctor@latest", ...process.argv.slice(2)];

const child = spawn(cmd, args, {
  cwd: projectRoot,
  stdio: "inherit",
  env: { ...process.env, NODE_OPTIONS: nodeOptions }
});

child.on("exit", (code) => process.exit(typeof code === "number" ? code : 1));
