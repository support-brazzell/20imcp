import assert from "node:assert/strict";
import { test } from "node:test";
import { getConfig } from "../src/config.js";

test("loads the general key and optional OAuth and combined keys", () => {
  const original = { ...process.env };

  try {
    process.env.TWENTYI_API_KEY = "general";
    process.env.TWENTYI_OAUTH_KEY = "oauth";
    process.env.TWENTYI_COMBINED_KEY = "combined";

    assert.deepEqual(getConfig(), {
      apiKey: "general",
      oauthKey: "oauth",
      combinedKey: "combined",
    });

    delete process.env.TWENTYI_OAUTH_KEY;
    delete process.env.TWENTYI_COMBINED_KEY;
    assert.equal(getConfig().oauthKey, undefined);
    assert.equal(getConfig().combinedKey, undefined);

    delete process.env.TWENTYI_API_KEY;
    assert.throws(getConfig, /TWENTYI_API_KEY is required/);
  } finally {
    process.env = original;
  }
});
