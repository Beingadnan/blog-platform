import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { Context } from "./context";
import { ZodError } from "zod";

export const t = initTRPC
  .context<Context>()
  .create({
    transformer: superjson,
    errorFormatter({ shape, error }) {
      return {
        ...shape,
        data: {
          ...shape.data,
          zodError:
            error.cause instanceof ZodError
              ? error.cause.flatten()
              : null,
        },
      };
    },
  });

export const router = t.router;
export const publicProcedure = t.procedure;
// Example middleware scaffold (add auth later if needed)
export const middleware = t.middleware;
export const TRPCUserError = TRPCError;