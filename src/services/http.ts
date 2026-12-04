import { displayError } from "../lib/error-messages";
import axios, { isAxiosError } from "axios";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1",
  withCredentials: true,
  timeout: 20000,
});

let accessToken = "";
let refreshInFlight: Promise<boolean> | null = null;

export function setToken(token: string) {
  accessToken = token;
}

export function refresh(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = client
      .post<{ accessToken: string }>("/auth/refresh")
      .then(({ data }) => {
        setToken(data.accessToken || "");
        return Boolean(accessToken);
      })
      .catch(() => {
        setToken("");
        return false;
      })
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

export async function api<T = any>(
  path: string,
  method = "GET",
  body?: unknown,
  retry = true,
  responseType?: "blob",
): Promise<T> {
  const token = accessToken;
  try {
    const response = await client.request<T>({
      url: path,
      method,
      data: body,
      responseType,
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    return response.status === 204 ? (undefined as T) : response.data;
  } catch (error) {
    if (!isAxiosError<{ message?: string | string[] }>(error)) throw error;
    const { response } = error;
    if (
      response?.status === 401 &&
      retry &&
      !path.startsWith("/auth/") &&
      !path.startsWith("/public/") &&
      ((accessToken && accessToken !== token) || (await refresh()))
    ) {
      return api<T>(path, method, body, false, responseType);
    }
    const data = response?.data;
    const message =
      data instanceof Blob
        ? await data
            .text()
            .then((value) => JSON.parse(value).message)
            .catch(() => undefined)
        : data?.message;
    throw new Error(
      Array.isArray(message)
        ? message.map(displayError).join(" · ")
        : displayError(
            message ||
              (response
                ? `Yêu cầu gặp lỗi (HTTP ${response.status}).`
                : error.message),
          ),
    );
  }
}

export function downloadDocument(id: string, preview = false) {
  return api<Blob>(
    `/documents/${encodeURIComponent(id)}/download${preview ? "?preview=true" : ""}`,
    "GET",
    undefined,
    true,
    "blob",
  );
}
