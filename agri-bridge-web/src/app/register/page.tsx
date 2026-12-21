"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Leaf, Lock, Mail, User } from "lucide-react";
import { register } from "@/lib/services/auth.service";
import type { PublicRegistrationRole } from "@/types/auth";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<PublicRegistrationRole>("FARMER");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
      });

      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create your account. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f7f2] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#173f2b] text-white">
            <Leaf size={32} />
          </div>

          <h1 className="text-3xl font-bold text-[#173f2b]">
            AgriBridge Ethiopia
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Connecting farmers, markets, and agricultural services
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
          {success ? (
            <div className="py-5 text-center">
              <CheckCircle2
                size={52}
                className="mx-auto mb-4 text-green-600"
              />

              <h2 className="text-2xl font-bold text-slate-900">
                Account created!
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                {role === "FARMER"
                  ? "Your AgriBridge farmer account has been created successfully."
                  : "Your AgriBridge buyer account has been created successfully."}{" "}
                Sign in to access your agricultural workspace.
              </p>

              <Link
                href="/login"
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#173f2b] py-3.5 font-semibold text-white transition hover:bg-[#245638]"
              >
                Continue to sign in
                <ArrowRight size={18} />
              </Link>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-bold text-slate-900">
                Create your account
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Join AgriBridge and connect with agricultural opportunities.
              </p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                <div>
                  <label
                    htmlFor="fullName"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Full name
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 focus-within:border-[#54804c]">
                    <User size={19} className="text-slate-400" />

                    <input
                      id="fullName"
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      autoComplete="name"
                      value={fullName}
                      onChange={(event) => setFullName(event.target.value)}
                      placeholder="Enter your full name"
                      className="w-full py-3.5 text-sm text-slate-800 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="role"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Account type
                  </label>

                  <select
                    id="role"
                    required
                    value={role}
                    onChange={(event) =>
                      setRole(event.target.value as PublicRegistrationRole)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-800 outline-none focus:border-[#54804c]"
                  >
                    <option value="FARMER">Farmer — I grow and sell produce</option>
                    <option value="BUYER">Buyer — I purchase agricultural produce</option>
                  </select>

                  <p className="mt-2 text-xs text-slate-500">
                    You can use your account to access features available to your role.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Email address
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 focus-within:border-[#54804c]">
                    <Mail size={19} className="text-slate-400" />

                    <input
                      id="email"
                      type="email"
                      required
                      maxLength={255}
                      autoComplete="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      className="w-full py-3.5 text-sm text-slate-800 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Password
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 focus-within:border-[#54804c]">
                    <Lock size={19} className="text-slate-400" />

                    <input
                      id="password"
                      type="password"
                      required
                      minLength={8}
                      maxLength={128}
                      autoComplete="new-password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full py-3.5 text-sm text-slate-800 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Confirm password
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 focus-within:border-[#54804c]">
                    <Lock size={19} className="text-slate-400" />

                    <input
                      id="confirmPassword"
                      type="password"
                      required
                      minLength={8}
                      maxLength={128}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      placeholder="Enter your password again"
                      className="w-full py-3.5 text-sm text-slate-800 outline-none"
                    />
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#173f2b] py-3.5 font-semibold text-white transition hover:bg-[#245638] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Creating account..." : "Create account"}
                  {!loading && <ArrowRight size={18} />}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-500">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[#387044] hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          AgriBridge Ethiopia © 2026
        </p>
      </div>
    </main>
  );
}
