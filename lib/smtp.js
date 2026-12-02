import tls from "tls";

export const cleanEnv = (val) => String(val || "").trim().replace(/^['"]|['"]$/g, "");

export function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function sanitizeHeaderText(value, maxLen = 160) {
  return String(value ?? "")
    .replace(/[\r\n]+/g, " ")
    .trim()
    .slice(0, maxLen);
}

/**
 * Pure Node.js SMTP Delivery over verified TLS (no insecure TLS bypass)
 */
export function sendSmtpEmailNode({ host, port, user, pass, to, subject, htmlBody }) {
  return new Promise((resolve, reject) => {
    const socket = tls.connect(
      {
        host,
        port,
        servername: host,
        minVersion: "TLSv1.2",
        rejectUnauthorized: true,
      },
      () => {
        let step = 0;
        let buffer = "";
        let settled = false;

        const finish = (err, result) => {
          if (settled) return;
          settled = true;
          if (err) reject(err);
          else resolve(result);
        };

        socket.setEncoding("utf8");

        const send = (cmd) => {
          socket.write(cmd + "\r\n");
        };

        socket.on("data", (chunk) => {
          buffer += chunk;
          const lines = buffer.split("\r\n");
          buffer = lines.pop();

          for (const line of lines) {
            if (!line) continue;
            const code = parseInt(line.substring(0, 3), 10);
            if (line.charAt(3) === "-") continue;

            if (step === 0 && code === 220) {
              step++;
              send("EHLO localhost");
            } else if (step === 1 && code === 250) {
              step++;
              send("AUTH LOGIN");
            } else if (step === 2 && code === 334) {
              step++;
              send(Buffer.from(user).toString("base64"));
            } else if (step === 3 && code === 334) {
              step++;
              send(Buffer.from(pass).toString("base64"));
            } else if (step === 4 && code === 235) {
              step++;
              send(`MAIL FROM:<${user}>`);
            } else if (step === 5 && code === 250) {
              step++;
              send(`RCPT TO:<${to}>`);
            } else if (step === 6 && code === 250) {
              step++;
              send("DATA");
            } else if (step === 7 && code === 354) {
              step++;
              const safeSubject = sanitizeHeaderText(subject, 160);
              const utf8Subject = `=?UTF-8?B?${Buffer.from(safeSubject).toString("base64")}?=`;
              const mime = [
                `From: Mahalakshmi Spice Heritage <${user}>`,
                `To: <${to}>`,
                `Subject: ${utf8Subject}`,
                "MIME-Version: 1.0",
                "Content-Type: text/html; charset=UTF-8",
                "Content-Transfer-Encoding: base64",
                "",
                Buffer.from(htmlBody).toString("base64"),
                ".",
              ].join("\r\n");
              send(mime);
            } else if (step === 8 && code === 250) {
              step++;
              send("QUIT");
              socket.end();
              finish(null, { success: true, method: "smtp-tls" });
            } else if (code >= 400) {
              socket.end();
              finish(new Error(`SMTP Error [${code}]: ${line}`));
            }
          }
        });

        socket.on("error", (err) => {
          finish(err);
        });

        socket.setTimeout(15000, () => {
          socket.destroy();
          finish(new Error("SMTP Connection timed out after 15 seconds"));
        });
      }
    );

    socket.on("error", (err) => {
      reject(err);
    });
  });
}
