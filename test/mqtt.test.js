import assert from "node:assert/strict";
import test from "node:test";
import { matchesTopic, validateFilter, validateTopic } from "../src/mqtt.js";

test("subscription filters match exact topics and MQTT wildcards", () => {
  assert.equal(matchesTopic("home/room/temperature", "home/room/temperature"), true);
  assert.equal(matchesTopic("home/+/temperature", "home/room/temperature"), true);
  assert.equal(matchesTopic("home/#", "home/room/temperature"), true);
  assert.equal(matchesTopic("home/+/temperature", "home/room/humidity"), false);
  assert.equal(matchesTopic("home/+", "home/room/temperature"), false);
});

test("hash filters match zero or more levels but not reserved dollar topics", () => {
  assert.equal(matchesTopic("home/#", "home"), true);
  assert.equal(matchesTopic("#", "$SYS/broker/uptime"), false);
  assert.equal(matchesTopic("$SYS/#", "$SYS/broker/uptime"), true);
});

test("published topic names reject wildcards, nulls, and oversized values", () => {
  assert.equal(validateTopic("home/room/temperature"), "");
  assert.notEqual(validateTopic(""), "");
  assert.notEqual(validateTopic("home/+/temperature"), "");
  assert.notEqual(validateTopic("home/\0temperature"), "");
  assert.notEqual(validateTopic("x".repeat(65_536)), "");
});

test("subscription filters enforce whole-level MQTT wildcards", () => {
  assert.equal(validateFilter("home/+/temperature"), "");
  assert.equal(validateFilter("home/#"), "");
  assert.notEqual(validateFilter(""), "");
  assert.notEqual(validateFilter("home/room#"), "");
  assert.notEqual(validateFilter("home/#/room"), "");
  assert.notEqual(validateFilter("home/\0room"), "");
});
