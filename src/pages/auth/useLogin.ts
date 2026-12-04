import { useAction } from "../../hooks/useRequests";
import { form } from "../../lib/format";
import { useState } from "react";

import { useAuth } from "../../hooks/useAuth";


import type { FormEvent } from "react";

export function useLogin() {
  const { login } = useAuth();
  const action = useAction();
  const [showPassword, setShowPassword] = useState(false);

  function submitLogin(event: FormEvent<HTMLFormElement>) {
    const values = form(event);
    void action.run(() =>
      login({ email: values.email, password: values.password }),
    );
  }

  function togglePassword() {
    setShowPassword((visible) => !visible);
  }

  return { action, showPassword, togglePassword, submitLogin };
}
