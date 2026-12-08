"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  type AuthActionState,
  loginCredentialsAction,
  loginGoogleAction,
} from "@/actions/auth.actions";

interface LoginFormProps {
  callbackUrl: string;
}

const initialAuthState: AuthActionState = {
  success: false,
  message: "",
};

/**
 * Accessible login form supporting Credentials (Server Action) and Google OAuth.
 */
export default function LoginForm({ callbackUrl }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(
    loginCredentialsAction,
    initialAuthState
  );

  const emailError = state.fieldErrors?.email?.[0];
  const passwordError = state.fieldErrors?.password?.[0];

  return (
    <div className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div>
        <p className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          CommerceCom Account
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">Sign In</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Access your orders, saved cart, and verified purchase reviews.
        </p>
      </div>

      {state.message && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {state.message}
        </div>
      )}

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="callbackUrl" value={callbackUrl} />

        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Email Address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            defaultValue={state.values?.email ?? ""}
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? "login-email-error" : undefined}
            placeholder="you@example.com"
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
          />
          {emailError && (
            <p id="login-email-error" role="alert" className="mt-1 text-xs text-red-600">
              {emailError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
          >
            Password
          </label>
          <input
            id="login-password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            aria-invalid={Boolean(passwordError)}
            aria-describedby={passwordError ? "login-password-error" : undefined}
            placeholder="••••••••"
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-400"
          />
          {passwordError && (
            <p
              id="login-password-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {passwordError}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {pending ? "Signing In..." : "Sign In"}
        </button>
      </form>

      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
        <span className="mx-3 text-xs uppercase text-zinc-400">or</span>
        <div className="flex-grow border-t border-zinc-200 dark:border-zinc-800" />
      </div>

      <form action={loginGoogleAction.bind(null, callbackUrl)}>
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          <span>Continue with Google</span>
        </button>
      </form>

      <p className="text-center text-xs text-zinc-600 dark:text-zinc-400">
        New to CommerceCom?{" "}
        <Link
          href={`/register${callbackUrl && callbackUrl !== "/" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""}`}
          className="font-semibold text-zinc-900 underline dark:text-zinc-100"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
