import { z } from "zod";

export const authSchema = z.object({
  email: z.string().trim().pipe(z.email("invalidEmail")),
  password: z.string().min(8, "invalidPassword"),
});
