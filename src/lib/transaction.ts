import { prisma } from "./prisma";
import type { Prisma, PrismaClient } from "@prisma/client";

export type PrismaTransactionClient = Omit<
  PrismaClient,
  "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends"
>;

/**
 * Runs a business operation inside an atomic database transaction.
 * Pass the transaction client `tx` to repository functions.
 *
 * @param fn - Async callback receiving transaction client `tx`
 * @param options - Transaction options (e.g. isolation level, timeout)
 */
export async function runInTransaction<T>(
  fn: (tx: PrismaTransactionClient) => Promise<T>,
  options?: {
    maxWait?: number;
    timeout?: number;
    isolationLevel?: Prisma.TransactionIsolationLevel;
  }
): Promise<T> {
  return prisma.$transaction(
    async (tx) => {
      return fn(tx as PrismaTransactionClient);
    },
    {
      maxWait: options?.maxWait ?? 5000,
      timeout: options?.timeout ?? 10000,
      isolationLevel: options?.isolationLevel,
    }
  );
}
