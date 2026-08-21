import { logger } from "@/lib/logger";

export type ActionResponse<T = void> = {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
};

/**
 * Formats and logs server action errors with structured logging.
 * Returns a clean ActionResponse object.
 */
export function handleActionError(
  error: unknown,
  fallbackMessage: string,
  context?: Record<string, unknown>
): ActionResponse<never> {
  logger.error(fallbackMessage, error, context);

  if (error instanceof Error) {
    return {
      success: false,
      error: error.message,
    };
  }

  return {
    success: false,
    error: fallbackMessage,
  };
}
