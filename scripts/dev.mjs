// هر دو برنامه با هم، در یک ترمینال.
//
// صف عمداً اینجا نیست: `npm run dev:queue` را جدا اجرا کنید. اگر با بقیه
// بالا بیاید، شکست‌خوردنش لای لاگ Next گم می‌شود و کسی نمی‌فهمد صورتحساب‌ها
// دیگر به مودیان نمی‌روند.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

const apps = [
  { name: "backend ", color: "\x1b[35m", cwd: join(root, "backend"), command: "php", args: ["artisan", "serve", "--port=8000"] },
  { name: "frontend", color: "\x1b[36m", cwd: join(root, "frontend"), command: "npm", args: ["run", "dev"] },
];

const children = [];
let shuttingDown = false;

for (const app of apps) {
  const child = spawn(app.command, app.args, { cwd: app.cwd, stdio: ["ignore", "pipe", "pipe"] });

  const prefix = `${app.color}${app.name}\x1b[0m │ `;
  const relay = (stream) => {
    let buffer = "";
    stream.setEncoding("utf8");
    stream.on("data", (chunk) => {
      buffer += chunk;
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) process.stdout.write(prefix + line + "\n");
    });
  };

  relay(child.stdout);
  relay(child.stderr);

  child.on("error", (error) => {
    process.stdout.write(`${prefix}اجرا نشد: ${error.message}\n`);
    stop(1);
  });

  // مردن یکی بدون دیگری یعنی نیمی از سامانه بالاست و کسی خبر ندارد.
  child.on("exit", (code) => {
    if (!shuttingDown) {
      process.stdout.write(`${prefix}با کد ${code} بسته شد؛ بقیه هم بسته می‌شوند.\n`);
      stop(code ?? 1);
    }
  });

  children.push(child);
}

function stop(code) {
  if (shuttingDown) return;
  shuttingDown = true;

  for (const child of children) child.kill("SIGTERM");
  setTimeout(() => process.exit(code), 300);
}

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => stop(0));
}
