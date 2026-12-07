import { useAction } from "../../hooks/useRequests";
import { form } from "../../lib/format";
import { useState } from "react";

import { useAuth } from "../../hooks/useAuth";

import type { FormEvent } from "react";

export function useLogin() {
  const { login, finishPasswordReset } = useAuth();
  const action = useAction();
  const [passwordReset, setPasswordReset] = useState<{
    email: string;
    token: string;
  }>();
  const [showPassword, setShowPassword] = useState(false);

  function submitLogin(event: FormEvent<HTMLFormElement>) {
    const values = form(event);
    void action.run(async () => {
      const token = await login({
        email: values.email,
        password: values.password,
      });
      if (token) setPasswordReset({ email: values.email, token });
    });
  }

  function submitPasswordReset(event: FormEvent<HTMLFormElement>) {
    const values = form(event);
    if (!passwordReset || action.busy) return;
    void action.run(async () => {
      if (values.password !== values.confirmation)
        throw new Error("Hai mật khẩu phải khớp nhau.");
      await finishPasswordReset({
        ...passwordReset,
        password: values.password,
      });
      setPasswordReset(undefined);
    });
  }

  function togglePassword() {
    setShowPassword((visible) => !visible);
  }

  return {
    action,
    showPassword,
    togglePassword,
    submitLogin,
    passwordReset,
    submitPasswordReset,
    cancelPasswordReset: () => setPasswordReset(undefined),
  };
}
