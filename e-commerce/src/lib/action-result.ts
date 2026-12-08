import type { ZodError } from "zod";

export type FieldErrors = Record<string, string[]>;

export type ActionResult<T = undefined> = {
  success: boolean;
  message: string;
  fieldErrors?: FieldErrors;
  data?: T;
};

/** Converts a ZodError into `{ fieldName: [message] }` map for form alerts. */
export function zodErrorsToFieldErrors(error: ZodError): FieldErrors {
  const fieldErrors: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? String(issue.path[0]) : "_form";
    if (!fieldErrors[key]) {
      fieldErrors[key] = [];
    }
    fieldErrors[key].push(issue.message);
  }
  return fieldErrors;
}

/** Builds a standardized successful ActionResult. */
export function actionSuccess<T = undefined>(
  message: string,
  data?: T
): ActionResult<T> {
  return data !== undefined
    ? { success: true, message, data }
    : { success: true, message };
}

/** Builds a standardized failed ActionResult without leaking internal errors. */
export function actionError<T = undefined>(
  message: string,
  fieldErrors?: FieldErrors
): ActionResult<T> {
  return fieldErrors
    ? { success: false, message, fieldErrors }
    : { success: false, message };
}
