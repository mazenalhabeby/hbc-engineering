#!/usr/bin/env node
/**
 * Minimal local SMTP server for testing: accepts every message and stores it as a .eml file.
 *   node scripts/smtp-sink.mjs <output-dir> [port=2525]
 * Point the app at it with SMTP_HOST=127.0.0.1 SMTP_PORT=2525 SMTP_SECURE=false SMTP_USER=u SMTP_PASSWORD=p
 * No mail ever leaves your machine.
 */
import net from "node:net";
import fs from "node:fs";

const dir = process.argv[2];
const port = Number(process.argv[3] ?? 2525);
if (!dir) {
  console.error("usage: smtp-sink.mjs <output-dir> [port]");
  process.exit(1);
}
fs.mkdirSync(dir, { recursive: true });
let n = 0;

net
  .createServer((sock) => {
    let inData = false;
    let buf = "";
    sock.write("220 sink ESMTP\r\n");
    sock.on("data", (chunk) => {
      buf += chunk.toString("utf8");
      if (inData) {
        if (buf.includes("\r\n.\r\n")) {
          fs.writeFileSync(`${dir}/mail-${++n}.eml`, buf.replace(/\r\n\.\r\n[\s\S]*$/, ""));
          buf = "";
          inData = false;
          sock.write("250 OK queued\r\n");
        }
        return;
      }
      let i;
      while ((i = buf.indexOf("\r\n")) >= 0) {
        const cmd = buf.slice(0, i).toUpperCase();
        buf = buf.slice(i + 2);
        if (cmd.startsWith("EHLO") || cmd.startsWith("HELO")) sock.write("250-sink\r\n250-AUTH PLAIN LOGIN\r\n250 8BITMIME\r\n");
        else if (cmd.startsWith("AUTH")) sock.write("235 ok\r\n");
        else if (cmd === "DATA") {
          sock.write("354 go\r\n");
          inData = true;
          break;
        } else if (cmd === "QUIT") {
          sock.write("221 bye\r\n");
          sock.end();
        } else sock.write("250 OK\r\n");
      }
    });
    sock.on("error", () => {});
  })
  .listen(port, "127.0.0.1", () => console.log(`smtp sink listening on 127.0.0.1:${port}, writing to ${dir}`));
