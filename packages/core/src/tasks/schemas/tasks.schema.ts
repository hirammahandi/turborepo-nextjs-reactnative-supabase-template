import { z } from "zod";

export const taskSchema = z.object({
  title: z.string().trim().min(1, "invalidTitle").max(160, "invalidTitle"),
});
