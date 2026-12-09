export function getConfig() {
  const apiKey = process.env.TWENTYI_API_KEY;

  if (!apiKey) {
    throw new Error("TWENTYI_API_KEY is required");
  }

  const readOnly = process.env.TWENTYI_READ_ONLY;

  if (readOnly !== undefined && readOnly !== "true" && readOnly !== "false") {
    throw new Error("TWENTYI_READ_ONLY must be true or false");
  }

  return {
    apiKey,
    oauthKey: process.env.TWENTYI_OAUTH_KEY || undefined,
    combinedKey: process.env.TWENTYI_COMBINED_KEY || undefined,
    readOnly: readOnly !== "false",
  };
}
