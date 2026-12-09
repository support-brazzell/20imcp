export function getConfig() {
  const apiKey = process.env.TWENTYI_API_KEY;

  if (!apiKey) {
    throw new Error("TWENTYI_API_KEY is required");
  }

  return {
    apiKey,
    oauthKey: process.env.TWENTYI_OAUTH_KEY || undefined,
    combinedKey: process.env.TWENTYI_COMBINED_KEY || undefined,
  };
}
