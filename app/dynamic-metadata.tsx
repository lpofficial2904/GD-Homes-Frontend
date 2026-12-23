import { connection } from 'next/server';

// These pages render static content but deliberately read live admin metadata.
// Keep a request-time region inside page-level Suspense for instant navigation.
export async function DynamicMetadata() {
  await connection();
  return null;
}
