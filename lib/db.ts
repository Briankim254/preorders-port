import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

function createClient() {
  const pool = mysql.createPool({
    uri: process.env.DATABASE_URL!,
    waitForConnections: true,
    connectionLimit: 10,
  });
  return drizzle(pool, { schema, mode: "default" });
}

type DrizzleClient = ReturnType<typeof createClient>;

let _client: DrizzleClient | undefined;

function getClient(): DrizzleClient {
  return (_client ??= createClient());
}

export const db = new Proxy({} as DrizzleClient, {
  get(_, key: string | symbol) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (getClient() as any)[key];
  },
});

export type DB = DrizzleClient;
