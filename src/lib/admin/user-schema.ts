import { z } from "zod";

import { USER_ROLES } from "@/db/schema";
import { SignUpSchema } from "@/lib/auth/schemas";

/** Admin add-account form: the sign-up fields plus the account's role. */
export const CreateUserSchema = SignUpSchema.extend({
  role: z.enum(USER_ROLES).default("guru"),
});

export type CreateUserInput = z.infer<typeof CreateUserSchema>;

/** PUT /api/admin/users/:id/password: same rules as sign-up. */
export const ResetPasswordSchema = SignUpSchema.pick({ password: true });

/** PATCH /api/admin/users/:id: the new role. */
export const UserRolePatchSchema = z
  .object({ role: z.enum(USER_ROLES) })
  .strict();
