import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import hi from "./hi.js";

const files = readdirSync(import.meta.dirname, { recursive: true }).filter((f) => /\.jsx?$/.test(f) && !/(^hi|test)\.js$/.test(f));
const code = files.map((f) => readFileSync(`${import.meta.dirname}/${f}`, "utf8")).join("\n");

test("every line of text has Hindi, with the same blanks to fill", () => {
  const used = [...code.matchAll(/\b(?:t|say)\("([^"]+)"/g)].map((m) => m[1]);
  assert.ok(used.length > 50);
  assert.deepEqual(used.filter((line) => !(line in hi)), []);
  const blanks = (line) => (line.match(/\{\w+\}/g) || []).sort().join();
  assert.deepEqual(Object.keys(hi).filter((line) => blanks(line) !== blanks(hi[line])), []);
});

test("no Hindi is left over from removed text", () => {
  const built = ["Tennis ball", "Leather ball"]; // put together in the code
  const server = Object.keys(hi).slice(Object.keys(hi).indexOf("Tournament not found"), Object.keys(hi).indexOf("About CricFolio")); // the backend's own messages
  assert.deepEqual(Object.keys(hi).filter((line) => !built.includes(line) && !server.includes(line) && !code.includes(`"${line}"`) && !new RegExp(`\\b${line}:`).test(code)), []);
});
