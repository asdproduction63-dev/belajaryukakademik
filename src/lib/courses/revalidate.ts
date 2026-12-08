import "server-only";

import { revalidateTag } from "next/cache";

import { CATALOG_TAG } from "./queries";

/**
 * Call after an admin changes a course or its lessons. `expire: 0`: the next
 * visitor waits for fresh data instead of seeing an old price or a course that
 * was just hidden.
 */
export function revalidateCatalog(): void {
  revalidateTag(CATALOG_TAG, { expire: 0 });
}
