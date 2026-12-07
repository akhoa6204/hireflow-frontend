import { api } from "../../services/http";

type Token = { access_token?: string };
type PickerResult = { action: string; docs?: { id: string }[] };
type View = {
  setIncludeFolders(value: boolean): View;
  setSelectFolderEnabled(value: boolean): View;
  setMimeTypes(value: string): View;
};
type Builder = {
  addView(view: View): Builder;
  setAppId(value: string): Builder;
  setDeveloperKey(value: string): Builder;
  setOAuthToken(value: string): Builder;
  setCallback(callback: (result: PickerResult) => void): Builder;
  build(): { setVisible(value: boolean): void };
};
type GoogleWindow = Window & {
  gapi: { load(name: string, options: { callback: () => void; onerror: () => void; timeout: number; ontimeout: () => void }): void };
  google: {
    accounts: { oauth2: { initTokenClient(options: {
      client_id: string;
      scope: string;
      include_granted_scopes: boolean;
      callback: (token: Token) => void;
      error_callback: () => void;
    }): { requestAccessToken(): void } } };
    picker: { DocsView: new () => View; PickerBuilder: new () => Builder };
  };
};

const browser = window as unknown as GoogleWindow;
type PickerConfig = { clientId: string; projectNumber: string; apiKey: string };

const buildConfig: PickerConfig = {
  clientId: import.meta.env.VITE_GOOGLE_PICKER_CLIENT_ID,
  projectNumber: import.meta.env.VITE_GOOGLE_PICKER_PROJECT_NUMBER,
  apiKey: import.meta.env.VITE_GOOGLE_PICKER_API_KEY,
};

function loadScript(url: string) {
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = url;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("Không tải được Google Picker."));
    };
    document.head.append(script);
  });
}

let ready: Promise<void> | undefined;

export async function chooseDriveFolder() {
  const config = await api<{ enabled: boolean; picker?: PickerConfig | null }>("/google/drive-picker-config");
  if (!config.enabled) throw new Error("Tích hợp Google đang tắt.");
  const { clientId, projectNumber, apiKey } = config.picker ?? buildConfig;
  if (!clientId || !projectNumber || !apiKey)
    throw new Error("Nhờ Admin cấu hình Google Picker trong Cấu hình hệ thống → Tích hợp Google.");
  ready ??= Promise.all([
    browser.gapi ? Promise.resolve() : loadScript("https://apis.google.com/js/api.js"),
    browser.google?.accounts ? Promise.resolve() : loadScript("https://accounts.google.com/gsi/client"),
  ]).then(() => new Promise<void>((resolve, reject) => {
    const fail = () => reject(new Error("Không tải được Google Picker."));
    browser.gapi.load("picker", { callback: resolve, onerror: fail, timeout: 10000, ontimeout: fail });
  })).catch((error) => {
    ready = undefined;
    throw error;
  });
  return ready.then(() => new Promise<string | undefined>((resolve, reject) => {
    const fail = () => reject(new Error("Không nhận được quyền chọn thư mục từ Google."));
    browser.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: "https://www.googleapis.com/auth/drive.file",
      include_granted_scopes: false,
      error_callback: fail,
      callback: ({ access_token: token }) => {
        if (!token) return fail();
        const { DocsView, PickerBuilder } = browser.google.picker;
        const view = new DocsView().setIncludeFolders(true).setSelectFolderEnabled(true)
          .setMimeTypes("application/vnd.google-apps.folder");
        new PickerBuilder().addView(view).setAppId(projectNumber).setDeveloperKey(apiKey)
          .setOAuthToken(token).setCallback((result) => {
            if (result.action === "cancel") resolve(undefined);
            if (result.action === "picked") resolve(result.docs?.[0]?.id);
          }).build().setVisible(true);
      },
    }).requestAccessToken();
  }));
}
