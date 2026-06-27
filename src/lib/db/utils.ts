/**
 * Helper utilities for Drizzle ORM operations
 */

/**
 * Filter out undefined values from an object for Drizzle insert/update operations
 */
export function filterUndefined<T extends Record<string, any>>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined)
  ) as Partial<T>
}

/**
 * Ensure required fields are present before insert operation
 */
export function ensureRequired<T extends Record<string, any>>(
  obj: T,
  requiredFields: (keyof T)[]
): T {
  const missing = requiredFields.filter(field => obj[field] === undefined)
  if (missing.length > 0) {
    throw new Error(
      `Missing required fields for database insert: ${missing.join(', ')}`
    )
  }
  return obj as T
}
