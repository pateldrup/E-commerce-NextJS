"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import {
  actionError,
  zodErrorsToFieldErrors,
  type ActionResult,
} from "@/lib/action-result";
import { connectToDatabase } from "@/lib/mongodb";
import { loginSchema, registerSchema } from "@/lib/validations/auth.schema";
import { User } from "@/models/User";

export interface AuthFormState extends ActionResult {
  values?: {
    name?: string;
    email?: string;
  };
}

function sanitizeCallbackUrl(raw: FormDataEntryValue | null): string {
  if (typeof raw !== "string" || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/";
  }
  return raw;
}

export async function loginAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const callbackUrl = sanitizeCallbackUrl(formData.get("callbackUrl"));

  const parsed = loginSchema.safeParse({ email, password });
  if (!parsed.success) {
    return {
      ...actionError("Please fix the highlighted errors.", zodErrorsToFieldErrors(parsed.error)),
      values: { email },
    };
  }

  let loginSucceeded = false;
  try {
    const result = await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
    if (!result || (typeof result === "object" && "error" in result && result.error)) {
      return {
        ...actionError("Invalid email or password."),
        values: { email },
      };
    }
    loginSucceeded = true;
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        ...actionError("Invalid email or password."),
        values: { email },
      };
    }
    return {
      ...actionError("Unable to sign in right now. Please try again."),
      values: { email },
    };
  }

  if (loginSucceeded) {
    redirect(callbackUrl);
  }

  return {
    ...actionError("Unable to sign in."),
    values: { email },
  };
}

export async function registerAction(
  _prevState: AuthFormState,
  formData: FormData
): Promise<AuthFormState> {
  const name = String(formData.get("name") ?? "");
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  const callbackUrl = sanitizeCallbackUrl(formData.get("callbackUrl"));

  const parsed = registerSchema.safeParse({
    name,
    email,
    password,
    confirmPassword,
  });

  if (!parsed.success) {
    return {
      ...actionError("Please fix the highlighted errors.", zodErrorsToFieldErrors(parsed.error)),
      values: { name, email },
    };
  }

  let created = false;
  try {
    await connectToDatabase();
    const existing = await User.findOne({ email: parsed.data.email }).lean();
    if (existing) {
      return {
        ...actionError("An account with this email already exists.", {
          email: ["Email is already registered"],
        }),
        values: { name, email },
      };
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      password: passwordHash,
      // Always enforce USER role; never accept role from client input.
      role: "USER",
    });

    const signInResult = await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
    created = !(
      typeof signInResult === "object" &&
      signInResult !== null &&
      "error" in signInResult &&
      signInResult.error
    );
  } catch {
    return {
      ...actionError("Registration failed. Please try again."),
      values: { name, email },
    };
  }

  if (created) {
    redirect(callbackUrl);
  }

  redirect(`/login?registered=1&callbackUrl=${encodeURIComponent(callbackUrl)}`);
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
