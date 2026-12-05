import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useCurrentUser } from "../../hooks/useCurrentUser";
import {
  useGoogleConnection,
  googleConnectionWarning,
} from "../../hooks/useGoogleConnection";
import { useAction } from "../../hooks/useRequests";
import { form } from "../../lib/format";
import { api } from "../../services/http";

import type { FormEvent } from "react";

export function useProfile() {
  const user = useCurrentUser();
  const canConnect = user.role !== "ADMIN";
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === "#google" && canConnect)
      document.getElementById("google")?.scrollIntoView();
  }, [hash, canConnect]);
  const google = useGoogleConnection(canConnect);
  const connection = useAction();
  const [revocationUnconfirmed, setRevocationUnconfirmed] = useState(false);
  const profile = useAction();
  const password = useAction();
  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0])
    .join("")
    .toLocaleUpperCase("vi");

  function connectGoogle() {
    void connection.run(async () => {
      const result = await api("/google/connect", "POST");
      location.assign(result.url);
    });
  }

  function disconnectGoogle() {
    if (!confirm("Ngắt kết nối sẽ dừng đồng bộ Gmail, Google Forms và Google Calendar. Dữ liệu đã nhập vẫn được lưu trong HireFlow. Tiếp tục?"))
      return;
    void connection.run(async () => {
      const result = await api<{ revoked: boolean }>("/google/disconnect", "POST");
      setRevocationUnconfirmed(!result.revoked);
    });
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    const values = form(event);
    void profile.run(() => api("/me", "PATCH", values));
  }

  function changePassword(event: FormEvent<HTMLFormElement>) {
    const element = event.currentTarget;
    const values = form(event);
    void password.run(async () => {
      if (values.newPassword !== values.confirmPassword)
        throw new Error("Mật khẩu xác nhận không khớp.");
      await api(
        "/me/password",
        "POST",
        { current: values.current, newPassword: values.newPassword },
        false,
      );
      element.reset();
    });
  }

  function getGoogleState(
    status: Parameters<typeof googleConnectionWarning>[0],
  ) {
    return {
      warning: googleConnectionWarning(status, false),
      connected: status?.status === "CONNECTED",
    };
  }

  return {
    user,
    initials,
    canConnect,
    google,
    connection,
    profile,
    password,
    connectGoogle,
    disconnectGoogle,
    revocationUnconfirmed,
    saveProfile,
    changePassword,
    getGoogleState,
  };
}
