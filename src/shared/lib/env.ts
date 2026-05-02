const requiredPublicEnv = ["NEXT_PUBLIC_APP_NAME"] as const;

function assertRequiredEnv(): void {
  for (const key of requiredPublicEnv) {
    if (!process.env[key]) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
  }
}

assertRequiredEnv();

export const env = {
  appName: process.env.NEXT_PUBLIC_APP_NAME!,
};
