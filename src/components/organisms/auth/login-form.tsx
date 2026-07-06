"use client";

import * as React from "react";
import { useActionState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";

import {
  resendConfirmationAction,
  signInAction,
  type AuthState,
} from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PasswordInput } from "@/components/molecules/password-input";

export function LoginForm() {
  const t = useTranslations("auth");
  const params = useSearchParams();
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    signInAction,
    null,
  );
  const [email, setEmail] = React.useState(params.get("email") ?? "");
  const [resendStatus, setResendStatus] = React.useState<
    "idle" | "sending" | "sent" | "error"
  >("idle");

  const justSignedUp = params.get("signup") === "check-email";
  const needsConfirmation =
    justSignedUp || (state && "code" in state && state.code === "email_not_confirmed");
  const stateEmail = state && "email" in state ? state.email : undefined;
  const resendEmail = stateEmail || email;

  const handleResend = async () => {
    if (!resendEmail) return;
    setResendStatus("sending");
    const res = await resendConfirmationAction(resendEmail);
    setResendStatus(res && "resent" in res ? "sent" : "error");
  };

  const errorMessage = (() => {
    if (!state || !("error" in state)) return null;
    if (state.code === "email_not_confirmed") return t("emailNotConfirmed");
    return t("loginError");
  })();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">{t("login")}</CardTitle>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-4">
          <input
            type="hidden"
            name="redirect"
            value={params.get("redirect") ?? "/dashboard"}
          />
          {justSignedUp ? (
            <div className="rounded-md border border-border bg-muted/40 p-3 text-sm">
              {t("checkEmailBanner")}
            </div>
          ) : null}
          <div className="space-y-2">
            <Label htmlFor="email">{t("email")}</Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="voce@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">{t("password")}</Label>
              <Link
                href="/forgot-password"
                className="text-xs text-muted-foreground underline-offset-4 hover:underline"
              >
                {t("forgotPassword")}
              </Link>
            </div>
            <PasswordInput
              id="password"
              name="password"
              required
              minLength={6}
              autoComplete="current-password"
            />
          </div>
          {errorMessage ? (
            <p className="text-sm text-destructive">{errorMessage}</p>
          ) : null}
          {needsConfirmation && resendEmail ? (
            <div className="space-y-1.5">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleResend}
                disabled={resendStatus === "sending"}
              >
                {resendStatus === "sending"
                  ? "…"
                  : resendStatus === "sent"
                    ? t("resendSent")
                    : t("resendCta")}
              </Button>
              {resendStatus === "error" ? (
                <p className="text-xs text-destructive">{t("resendError")}</p>
              ) : null}
            </div>
          ) : null}
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "…" : t("signInCta")}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            {t("noAccount")}{" "}
            <Link href="/signup" className="font-medium text-foreground underline">
              {t("signup")}
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
