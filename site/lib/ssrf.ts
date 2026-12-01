import dns from "node:dns";
import net from "node:net";
import ipaddr from "ipaddr.js";
import { Agent } from "undici";
export function publicIP(address: string) {
  if (!ipaddr.isValid(address)) return false;
  const ip = ipaddr.parse(address);
  if (ip.range() !== "unicast") return false;
  return (
    ip.kind() === "ipv4" ||
    (ip as ipaddr.IPv6).match(ipaddr.parse("2000::") as ipaddr.IPv6, 3)
  );
}
export function target(raw: unknown) {
  if (typeof raw !== "string" || raw.length > 4096) throw Error("Invalid URL");
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw Error("Invalid URL");
  }
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.hash ||
    (url.port && url.port !== "8443")
  )
    throw Error("Invalid URL");
  const host = url.hostname
    .replace(/^\[|\]$/g, "")
    .replace(/\.$/, "")
    .toLowerCase();
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    (net.isIP(host) && !publicIP(host))
  )
    throw Error("Blocked address");
  return url;
}
export function checkAnswers(answers: dns.LookupAddress[]) {
  if (!answers.length || answers.some((a) => !publicIP(a.address)))
    throw Error("Blocked address");
  return answers;
}
export function dispatcher() {
  return new Agent({
    connect: {
      lookup(host, options, cb) {
        dns.lookup(host, { all: true, verbatim: true }, (err, answers) => {
          if (err) return cb(err, "", 0);
          try {
            checkAnswers(answers);
          } catch {
            return cb(Error("Blocked address"), "", 0);
          }
          if (options.all) cb(null, answers);
          else cb(null, answers[0].address, answers[0].family);
        });
      },
    },
  });
}
