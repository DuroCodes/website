import type * as z from "zod/mini";
import { Err, Ok } from "./result";

export const zodFetch = async <T>(
  schema: z.ZodMiniType<T>,
  error: string,
  ...args: Parameters<typeof fetch>
) => {
  try {
    const response = await fetch(...args);
    if (!response.ok) return Err(error);

    const json: unknown = await response.json();
    const parsed = schema.safeParse(json);
    if (!parsed.success) return Err(error);

    return Ok(parsed.data);
  } catch {
    return Err(error);
  }
};
