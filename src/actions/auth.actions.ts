"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { loginSchema, registerSchema } from "@/lib/validations/auth.schema";
import UserModel from "@/models/User";

export interface AuthActionState {
  success: boolean;
  message: string;
  fieldErrors?: Partial<
    Record<"name" | "email" | "password" | "confirmPassword", string[]>
  >;
  values?: {
    name?: string;
    email?: string;
  };
}

function sanitizeCallbackUrl(raw?: string | null): string {
  if (!raw || typeof raw !== "string") return "/";
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return "/";
  return trimmed;
}

/**
 * Server Action: Register a new USER account with a bcrypt-hashed password.
 */
export async function registerUserAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const name = typeof formData.get("name") === "string" ? String(formData.get("name")) : "";
  const email = typeof formData.get("email") === "string" ? String(formData.get("email")) : "";
  const password =
    typeof formData.get("password") === "string" ? String(formData.get("password")) : "";
  const confirmPassword =
    typeof formData.get("confirmPassword") === "string"
      ? String(formData.get("confirmPassword"))
      : "";
  const callbackUrl = sanitizeCallbackUrl(
    typeof formData.get("callbackUrl") === "string"
      ? String(formData.get("callbackUrl"))
      : "/"
  );

  const parsed = registerSchema.safeParse({
    name,
    email,
    password,
    confirmPassword,
  });

  if (!parsed.success) {
    const fieldErrors: AuthActionState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (
        key === "name" ||
        key === "email" ||
        key === "password" ||
        key === "confirmPassword"
      ) {
        fieldErrors[key] ??= [];
        fieldErrors[key].push(issue.message);
      }
    }
    return {
      success: false,
      message: "Please fix the highlighted registration fields.",
      fieldErrors,
      values: { name, email },
    };
  }

  try {
    await connectToDatabase();
    const normalizedEmail = parsed.data.email.toLowerCase();

    const existing = await UserModel.findOne({ email: normalizedEmail }).lean();
    if (existing) {
      return {
        success: false,
        message: "An account with this email already exists.",
        fieldErrors: { email: ["Email is already registered"] },
        values: { name: parsed.data.name, email: parsed.data.email },
      };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 10);

    await UserModel.create({
      name: parsed.data.name,
      email: normalizedEmail,
      password: hashedPassword,
      role: "USER",
      image: "",
    });

    await signIn("credentials", {
      email: normalizedEmail,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        success: false,
        message: "Account created, please sign in from the login page.",
        values: { name, email },
      };
    }
    console.error("registerUserAction failed:", error);
    return {
      success: false,
      message: "Unable to create your account right now. Please try again.",
      values: { name, email },
    };
  }

  redirect(callbackUrl);
}

/**
 * Server Action: Authenticate a user with email and password credentials.
 */
export async function loginCredentialsAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = typeof formData.get("email") === "string" ? String(formData.get("email")) : "";
  const password =
    typeof formData.get("password") === "string" ? String(formData.get("password")) : "";
  const callbackUrl = sanitizeCallbackUrl(
    typeof formData.get("callbackUrl") === "string"
      ? String(formData.get("callbackUrl"))
      : "/"
  );

  const parsed = loginSchema.safeParse({ email, password });
  if (!parsed.success) {
    const fieldErrors: AuthActionState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (key === "email" || key === "password") {
        fieldErrors[key] ??= [];
        fieldErrors[key].push(issue.message);
      }
    }
    return {
      success: false,
      message: "Please enter a valid email and password.",
      fieldErrors,
      values: { email },
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email.toLowerCase(),
      password: parsed.data.password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        success: false,
        message: "Invalid email or password.",
        values: { email: parsed.data.email },
      };
    }
    console.error("loginCredentialsAction failed:", error);
    return {
      success: false,
      message: "Unable to sign in right now. Please try again.",
      values: { email: parsed.data.email },
    };
  }

  redirect(callbackUrl);
}

/**
 * Server Action: Initiate Google OAuth login.
 */
export async function loginGoogleAction(callbackUrl: string = "/"): Promise<void> {
  await signIn("google", { redirectTo: sanitizeCallbackUrl(callbackUrl) });
}

/**
 * Server Action: Sign out the current session.
 */
export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/" });
}
