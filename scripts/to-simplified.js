/**
 * 繁体 → 简体（与网页 global-script-toggle 同向：OpenCC tw→cn）。
 * 佛典用字在繁体底本里已是「云 / 布施 / 尸 / 舍利弗」等，OpenCC 不会误改；
 * script-fixes.js 的 TRADITIONAL_FIXES 是简→繁修正，繁→简不需要反向套用。
 *
 * 依赖：opencc-js（构建时自动装到 /tmp/opencc-seo，不进仓库）。
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const VENDOR_PREFIX = "/tmp/opencc-seo";
const TO_SIMPLIFIED_QUOTES = { "「": "“", "」": "”", "『": "‘", "』": "’" };

let converter = null;

function loadOpenCC() {
  const candidates = [
    path.join(__dirname, "..", "node_modules", "opencc-js"),
    path.join(VENDOR_PREFIX, "node_modules", "opencc-js"),
  ];
  for (const candidate of candidates) {
    try {
      return require(candidate);
    } catch {
      // continue
    }
  }
  fs.mkdirSync(VENDOR_PREFIX, { recursive: true });
  execSync(`npm install opencc-js@1.0.5 --prefix "${VENDOR_PREFIX}" --silent`, {
    stdio: "inherit",
  });
  return require(path.join(VENDOR_PREFIX, "node_modules", "opencc-js"));
}

function getConverter() {
  if (!converter) {
    const OpenCC = loadOpenCC();
    converter = OpenCC.Converter({ from: "tw", to: "cn" });
  }
  return converter;
}

function toSimplified(text) {
  if (!text) return "";
  const converted = getConverter()(String(text));
  return converted.replace(/[「」『』]/g, (ch) => TO_SIMPLIFIED_QUOTES[ch] || ch);
}

module.exports = { toSimplified };
