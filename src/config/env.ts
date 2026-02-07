// function readPublicEnv(key: string): string {
//   const value = process.env[key];
//   if (!value) {
//     throw new Error(`Missing environment variable: ${key}`);
//   }
//   return value;
// }

export const env = {
  apiBaseUrl: "https://nexteragame.liara.run/api/v1",
  socketBaseUrl: "https://nexteragame.liara.run",
};
