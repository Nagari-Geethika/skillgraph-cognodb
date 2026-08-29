import 'dotenv/config';
import neo4j from 'neo4j-driver';

const required = ['COGNODB_URI', 'COGNODB_USERNAME', 'COGNODB_PASSWORD'];

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing environment variable: ${key}`);
  }
}

export const driver = neo4j.driver(
  process.env.COGNODB_URI,
  neo4j.auth.basic(
    process.env.COGNODB_USERNAME,
    process.env.COGNODB_PASSWORD
  ),
  {
    maxConnectionPoolSize: 20,
    connectionAcquisitionTimeout: 10000
  }
);

export async function closeDriver() {
  await driver.close();
}
