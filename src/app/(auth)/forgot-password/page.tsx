import { Suspense } from "react";

import { ForgotPasswordForm } from "@/components/organisms/auth/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <Suspense>
      <ForgotPasswordForm />
    </Suspense>
  );
}
