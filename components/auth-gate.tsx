"use client";

import { useEffect, useState } from "react";
import {
  clearAuthSession,
  createSessionFromEmail,
  readAuthSession,
  readStoredAuthUser,
  saveAuthSession,
  saveStoredAuthUser,
  type AuthSession
} from "@/lib/utils/auth-session";

type AuthMode = "signin" | "signup";

type FormState = {
  email: string;
  password: string;
  confirmPassword: string;
};

const initialFormState: FormState = {
  email: "",
  password: "",
  confirmPassword: ""
};

export function AuthGate({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [mode, setMode] = useState<AuthMode>("signin");
  const [formState, setFormState] = useState<FormState>(initialFormState);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const savedSession = readAuthSession();
    const savedUser = readStoredAuthUser();

    if (savedSession && savedUser && savedSession.email === savedUser.email) {
      setSession(savedSession);
    }

    if (!savedUser) {
      setMode("signup");
    }

    setIsReady(true);
  }, []);

  const updateField = (field: keyof FormState, value: string) => {
    setFormState((current) => ({ ...current, [field]: value }));
    setError(null);
  };

  const resetForm = () => {
    setFormState(initialFormState);
  };

  const handleSignUp = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const email = formState.email.trim().toLowerCase();
    const password = formState.password.trim();
    const confirmPassword = formState.confirmPassword.trim();

    if (!email || !password || !confirmPassword) {
      setError("Complete all sign up fields to create your account.");
      return;
    }

    if (password.length < 6) {
      setError("Use a password with at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const nextUser = {
      email,
      password,
      displayName: createSessionFromEmail(email).displayName
    };

    saveStoredAuthUser(nextUser);

    const nextSession = createSessionFromEmail(email);
    saveAuthSession(nextSession);
    setSession(nextSession);
    resetForm();
  };

  const handleSignIn = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const email = formState.email.trim().toLowerCase();
    const password = formState.password.trim();
    const savedUser = readStoredAuthUser();

    if (!email || !password) {
      setError("Enter your email and password to continue.");
      return;
    }

    if (!savedUser) {
      setError("No account found yet. Create one with Sign up first.");
      setMode("signup");
      return;
    }

    if (savedUser.email !== email || savedUser.password !== password) {
      setError("Incorrect email or password.");
      return;
    }

    const nextSession = createSessionFromEmail(email);
    saveAuthSession(nextSession);
    setSession(nextSession);
    resetForm();
  };

  const handleLogout = () => {
    clearAuthSession();
    setSession(null);
    setMode("signin");
    setError(null);
  };

  if (!isReady) {
    return <div className="min-h-screen bg-violet-950" />;
  }

  if (!session) {
    const savedUser = readStoredAuthUser();

    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,rgba(168,85,247,0.22),transparent_35%),linear-gradient(180deg,#2e1065_0%,#09090b_100%)] px-6 py-10 text-white">
        <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <section className="space-y-6">
            <div className="inline-flex rounded-full border border-fuchsia-400/30 bg-fuchsia-400/10 px-4 py-2 text-xs uppercase tracking-[0.35em] text-fuchsia-200">
              Secure Access Required
            </div>
            <div className="space-y-4">
              <p className="glitch text-sm uppercase tracking-[0.3em] text-fuchsia-200" data-text="PayIndex">
                PayIndex
              </p>
              <h1 className="max-w-2xl text-4xl font-semibold leading-tight text-white sm:text-5xl">
                Sign in with your email and password to access the main PayIndex workspace.
              </h1>
              <p className="max-w-xl text-base text-violet-100/80 sm:text-lg">
                Create an account once, then sign in to access invoices, wallet tools, and your operator profile.
              </p>
            </div>
          </section>

          <section className="rounded-3xl border border-violet-700/70 bg-violet-950/80 p-6 shadow-2xl shadow-violet-950/50 backdrop-blur sm:p-8">
            <div className="mb-6 flex rounded-2xl border border-violet-800/80 bg-violet-900/60 p-1">
              <button
                className={`flex-1 rounded-xl px-4 py-3 text-sm font-medium transition ${mode === "signin" ? "bg-fuchsia-500 text-white" : "text-violet-200 hover:bg-violet-800/80"}`}
                onClick={() => {
                  setMode("signin");
                  setError(null);
                }}
                type="button"
              >
                Sign in
              </button>
              <button
                className={`flex-1 rounded-xl px-4 py-3 text-sm font-medium transition ${mode === "signup" ? "bg-fuchsia-500 text-white" : "text-violet-200 hover:bg-violet-800/80"}`}
                onClick={() => {
                  setMode("signup");
                  setError(null);
                }}
                type="button"
              >
                Sign up
              </button>
            </div>

            {mode === "signin" ? (
              <form className="space-y-4" onSubmit={handleSignIn}>
                <div>
                  <h2 className="text-2xl font-semibold text-white">Welcome back</h2>
                  <p className="mt-2 text-sm text-violet-200/80">Use your registered email and password to enter PayIndex.</p>
                </div>
                <label className="grid gap-2 text-sm text-violet-100">
                  Email
                  <input
                    className="rounded-2xl border border-violet-700/70 bg-violet-900/70 px-4 py-3 text-white outline-none transition placeholder:text-violet-300/50 focus:border-fuchsia-400"
                    onChange={(event) => updateField("email", event.target.value)}
                    placeholder="operator@payindex.app"
                    type="email"
                    value={formState.email}
                  />
                </label>
                <label className="grid gap-2 text-sm text-violet-100">
                  Password
                  <input
                    className="rounded-2xl border border-violet-700/70 bg-violet-900/70 px-4 py-3 text-white outline-none transition placeholder:text-violet-300/50 focus:border-fuchsia-400"
                    onChange={(event) => updateField("password", event.target.value)}
                    placeholder="Enter password"
                    type="password"
                    value={formState.password}
                  />
                </label>
                {savedUser ? <p className="text-xs text-violet-300/70">Registered account: {savedUser.email}</p> : null}
                {error ? <p className="text-sm text-rose-300">{error}</p> : null}
                <button className="w-full rounded-2xl bg-fuchsia-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-fuchsia-400" type="submit">
                  Sign in to PayIndex
                </button>
              </form>
            ) : (
              <form className="space-y-4" onSubmit={handleSignUp}>
                <div>
                  <h2 className="text-2xl font-semibold text-white">Create your account</h2>
                  <p className="mt-2 text-sm text-violet-200/80">Set up your email and password before entering the PayIndex workspace.</p>
                </div>
                <label className="grid gap-2 text-sm text-violet-100">
                  Email
                  <input
                    className="rounded-2xl border border-violet-700/70 bg-violet-900/70 px-4 py-3 text-white outline-none transition placeholder:text-violet-300/50 focus:border-fuchsia-400"
                    onChange={(event) => updateField("email", event.target.value)}
                    placeholder="operator@payindex.app"
                    type="email"
                    value={formState.email}
                  />
                </label>
                <label className="grid gap-2 text-sm text-violet-100">
                  Password
                  <input
                    className="rounded-2xl border border-violet-700/70 bg-violet-900/70 px-4 py-3 text-white outline-none transition placeholder:text-violet-300/50 focus:border-fuchsia-400"
                    onChange={(event) => updateField("password", event.target.value)}
                    placeholder="Choose password"
                    type="password"
                    value={formState.password}
                  />
                </label>
                <label className="grid gap-2 text-sm text-violet-100">
                  Confirm password
                  <input
                    className="rounded-2xl border border-violet-700/70 bg-violet-900/70 px-4 py-3 text-white outline-none transition placeholder:text-violet-300/50 focus:border-fuchsia-400"
                    onChange={(event) => updateField("confirmPassword", event.target.value)}
                    placeholder="Confirm password"
                    type="password"
                    value={formState.confirmPassword}
                  />
                </label>
                {error ? <p className="text-sm text-rose-300">{error}</p> : null}
                <button className="w-full rounded-2xl bg-fuchsia-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-fuchsia-400" type="submit">
                  Create account and continue
                </button>
              </form>
            )}
          </section>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto flex w-full max-w-7xl justify-end px-6 pt-6">
        <button
          className="rounded-xl border border-violet-700/70 bg-violet-950/80 px-4 py-2 text-sm font-medium text-violet-100 transition hover:bg-violet-900"
          onClick={handleLogout}
          type="button"
        >
          Sign out
        </button>
      </div>
      {children}
    </>
  );
}