import { useEffect, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import "./integration-motion.css";
import { WorkspaceIcon } from "../../components/layout/WorkspaceIcon";

const supportEmail = "khoaanh662004@gmail.com";
const deletionEmail = `mailto:${supportEmail}?subject=HireFlow%20data%20deletion%20request`;
export const googlePermissionsUrl = "https://myaccount.google.com/connections";

const policyLinks = [
  ["/privacy", "Privacy Policy"],
  ["/terms", "Terms of Service"],
  ["/data-deletion", "Yêu cầu xóa dữ liệu"],
];
const container = "mx-auto w-full max-w-6xl px-5 sm:px-8";
const primaryAction = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-accent px-5 text-sm font-semibold text-white no-underline hover:bg-accent-hover";
const footerLink = "w-fit text-slate-300 no-underline hover:text-white hover:underline";

export function PublicLayout({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <div className="flex min-h-dvh flex-col bg-white text-ink">
      <header className="border-b border-line bg-white">
        <div className={`${container} flex min-h-[76px] flex-wrap items-center justify-between gap-3 py-3`}>
          <Link to="/" aria-label="HireFlow home">
            <img className="block w-36 sm:w-40" src="/branding/hireflow-logo.svg" alt="HireFlow" width="160" height="45" />
          </Link>
          {pathname !== "/login" && (
            <Link to="/login" className={primaryAction}>Đăng nhập</Link>
          )}
        </div>
      </header>
      <main className="flex flex-1 flex-col">{children}</main>
      <footer className="bg-ink text-white">
        <div className={container}>
          <div className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_0.95fr_1.15fr] lg:py-14">
            <div>
              <Link to="/" aria-label="HireFlow home">
                <img className="block w-40" src="/branding/hireflow-logo-dark.svg" alt="HireFlow" width="160" height="45" />
              </Link>
              <p className="mb-0 mt-3 max-w-60 text-sm leading-relaxed text-slate-300">Không gian làm việc dành cho đội ngũ tuyển dụng.</p>
            </div>
            <nav aria-label="Sản phẩm" className="grid content-start gap-2.5 text-sm">
              <h2 className="m-0 mb-1 text-base font-semibold">Sản phẩm</h2>
              <Link className={footerLink} to="/">Trang chủ</Link>
              <Link className={footerLink} to="/login">Đăng nhập HireFlow</Link>
            </nav>
            <nav aria-label="Chính sách" className="grid content-start gap-2.5 text-sm">
              <h2 className="m-0 mb-1 text-base font-semibold">Chính sách</h2>
              {policyLinks.map(([path, label]) => <Link className={footerLink} to={path} key={path}>{label}</Link>)}
            </nav>
            <div className="text-sm">
              <h2 className="m-0 mb-3 text-base font-semibold">Liên hệ hỗ trợ</h2>
              <p className="my-0 mb-3 text-slate-300">Hỗ trợ tài khoản, tích hợp Google và yêu cầu về dữ liệu.</p>
              <a className={`${footerLink} inline-flex max-w-full items-center gap-2 break-all`} href={`mailto:${supportEmail}`}>
                <WorkspaceIcon name="/inbox" />
                {supportEmail}
              </a>
            </div>
          </div>
          <div className="border-t border-white/15 py-5 text-xs text-slate-300">© {new Date().getFullYear()} HireFlow. Bảo lưu mọi quyền.</div>
        </div>
      </footer>
    </div>
  );
}

const integrations = [
  { name: "Gmail", logos: ["gmail"], title: "Tiếp nhận hồ sơ qua email", purpose: "Xem thư và CV ứng tuyển, theo dõi phản hồi của ứng viên và gửi thư từ hộp thư đã kết nối." },
  { name: "Google Forms và Drive", logos: ["forms", "drive"], title: "Nhập hồ sơ từ biểu mẫu", purpose: "Đồng bộ câu trả lời từ biểu mẫu tuyển dụng đã chọn và đọc CV Drive được đính kèm." },
  { name: "Google Calendar và Meet", logos: ["calendar", "meet"], title: "Điều phối lịch phỏng vấn", purpose: "Tạo và cập nhật lịch phỏng vấn, tạo link Google Meet cho buổi phỏng vấn trực tuyến và đồng bộ phản hồi tham dự." },
];

const googleTools = [
  { logo: "gmail", name: "Gmail" },
  { logo: "forms", name: "Google Forms" },
  { logo: "drive", name: "Google Drive" },
  { logo: "calendar", name: "Google Calendar" },
  { logo: "meet", name: "Google Meet" },
];

function GoogleIntegrationFlow() {
  const orbitFrame = "pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[60%] -translate-x-1/2 -translate-y-1/2";

  return (
    <figure
      aria-label="Minh họa Gmail, Google Forms, Drive, Calendar và Meet kết nối với HireFlow"
      className="relative isolate m-0 aspect-[10/7] min-w-0"
    >
      <div aria-hidden="true" className="absolute inset-[14%] rounded-full bg-emerald-200/60 blur-3xl" />
      {googleTools.map(({ logo }, index) => (
        <div
          key={logo}
          aria-hidden="true"
          style={{ rotate: `${index * 72 - 28}deg` }}
          className={`${orbitFrame} z-0`}
        >
          <div className="absolute inset-x-0 inset-y-[15%] rounded-[50%] ring-1 ring-accent/20" />
        </div>
      ))}
      <div className="absolute left-1/2 top-1/2 z-10 grid aspect-square w-[23%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white bg-white shadow-xl ring-1 ring-accent/12">
        <img src="/branding/hireflow-symbol.svg" alt="HireFlow" className="size-[68%]" />
      </div>
      {googleTools.map(({ logo, name }, index) => {
        const angle = index * 72 - 28;
        const phase = (index * 2) % googleTools.length;

        return (
          <div
            key={logo}
            style={{ rotate: `${angle}deg` }}
            className={`${orbitFrame} z-20`}
          >
            <div
              style={{
                offsetRotate: `${-angle}deg`,
                offsetDistance: `${phase * 20}%`,
                animationDelay: `${phase * -4}s`,
              }}
              className="integration-tool absolute top-0 left-0 grid aspect-square w-[18%] place-items-center rounded-xl border border-white bg-white shadow-md ring-1 ring-accent/10 sm:rounded-2xl"
            >
              <img src={`/branding/google/${logo}.svg`} alt={name} className="size-[63%] object-contain" />
            </div>
          </div>
        );
      })}
    </figure>
  );
}

export function LandingPage() {
  return (
    <PublicLayout>
      <section className="overflow-hidden border-b border-line bg-[radial-gradient(ellipse_at_top_right,#d9f3eb,transparent_68%),linear-gradient(145deg,#fff,#f3f9f7)]">
        <div className={`${container} grid items-center gap-10 py-12 md:grid-cols-[1.08fr_1fr] md:gap-12 lg:py-24`}>
          <div>
            <h1 className="m-0 max-w-xl text-4xl leading-[1.12] font-bold tracking-tight lg:text-6xl">Quản lý tuyển dụng với <span className="text-accent">HireFlow</span></h1>
            <p className="mb-6 mt-5 max-w-lg text-[1.05rem] leading-relaxed text-muted">Tiếp nhận hồ sơ, theo dõi ứng viên và điều phối lịch phỏng vấn trong cùng một không gian làm việc.</p>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/login" className={primaryAction}>Vào không gian làm việc <span aria-hidden="true">→</span></Link>
            </div>
          </div>
          <GoogleIntegrationFlow />
        </div>
      </section>
      <section id="google-tools" className={`${container} py-12 md:py-16`} aria-labelledby="google-tools-title">
        <h2 id="google-tools-title" className="m-0 text-3xl font-bold tracking-tight">Kết nối công cụ Google</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {integrations.map(({ name, logos, title, purpose }) => (
            <article key={name} className="rounded-2xl border border-line bg-white p-5 shadow-panel sm:p-6">
              <div className="flex items-center gap-3 text-sm font-semibold text-accent">
                <span className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-line bg-canvas px-2.5">
                  {logos.map((logo) => (
                    <img key={logo} src={`/branding/google/${logo}.svg`} alt="" width={22} height={22} className="size-[22px] object-contain" />
                  ))}
                </span>
                {name}
              </div>
              <h3 className="mb-0 mt-4 text-lg font-bold">{title}</h3>
              <p className="mb-0 mt-2 text-sm leading-relaxed text-muted">{purpose}</p>
            </article>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}

function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <PublicLayout>
      <div className="border-b border-line bg-accent-soft">
        <div className={`${container} py-9 sm:py-12`}>
          <Link to="/" className="text-sm font-semibold text-accent no-underline hover:underline">← Trang chủ</Link>
          <h1 lang="en" className="mb-0 mt-3 text-3xl font-bold tracking-tight sm:text-5xl">{title}</h1>
        </div>
      </div>
      <div className={`${container} grid gap-6 py-8 lg:grid-cols-[13rem_1fr] lg:gap-12 lg:py-12`}>
        <nav aria-label="Chính sách và dữ liệu" className="flex flex-wrap content-start gap-1 self-start rounded-xl border border-line bg-canvas p-2 lg:grid">
          {policyLinks.map(([path, label]) => (
            <NavLink key={path} to={path} className={({ isActive }) =>
              `rounded-lg px-3 py-2 text-sm font-semibold no-underline ${isActive ? "bg-accent-soft text-accent" : "text-muted hover:bg-white hover:text-ink"}`
            }>{label}</NavLink>
          ))}
        </nav>
        <article lang="en" className="min-w-0 max-w-3xl leading-relaxed text-slate-700 [&_a]:break-words [&_a]:text-accent [&_h2]:mb-2 [&_h2]:mt-7 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-ink [&_p]:my-3 [&>p:first-child]:mt-0">
          {children}
        </article>
      </div>
    </PublicLayout>
  );
}

export function PrivacyPage() {
  return (
    <LegalPage title="HireFlow Privacy Policy">
      <p>HireFlow is a recruitment workspace. This policy explains how HireFlow processes recruiter account details, applicant information and data received through a recruiter’s optional Google connection.</p>
      <h2>Google data we access and why</h2>
      <ul className="list-disc space-y-3 pl-6">
        <li><strong>Google identity.</strong> We verify the Google account identifier and verified email address to bind the connection to the recruiter’s HireFlow account. HireFlow uses its own sign-in for workspace access.</li>
        <li><strong>Gmail.</strong> We search the connected mailbox using a configured recruitment query or HireFlow’s recruitment rules, and find replies in linked candidate threads. We may keep message and thread identifiers, sender and recipients, subject, a portion of plain-text content, timestamps and attachment names and sizes. We read PDF or DOCX attachments for intake or authorized review and send recruitment, reply and interview-related emails from the connected account. Gmail messages are not deleted or modified by HireFlow.</li>
        <li><strong>Google Forms.</strong> We read the structure and responses of recruitment forms a recruiter connects. We store the form identifier and configuration, and import mapped information such as name, email, phone, screening answers, job choice and uploaded-file references for the recruitment workflow.</li>
        <li><strong>Google Drive.</strong> We read metadata and download the CV referenced by a connected form response. The Drive grant allows broad read access, but this feature fetches the referenced file by its ID. When an administrator or team lead enables optional team CV backups and the team lead grants write access, HireFlow writes to the Drive folder selected and authorized by the team lead and copies newly imported or uploaded CVs there, including CVs received from Gmail or Forms. These copies inherit the destination folder’s access permissions.</li>
        <li><strong>Google Calendar.</strong> We create, read, update and cancel HireFlow interview events on the organizer’s primary calendar. Event data can include interview times, guest email addresses, meeting location or Google Meet links and attendance responses. We store the details needed to show and manage the interview in HireFlow.</li>
      </ul>
      <h2>Processing, sharing and security</h2>
      <p>HireFlow processes this data to deliver recruitment features in the workspace. Recruitment data and connection metadata are stored in PostgreSQL. CV copies are stored as authenticated Cloudinary assets after file type and size checks. The backend checks the viewer’s application permissions before serving a file and uses a short-lived storage URL internally. Google access and refresh tokens are encrypted with AES-256-GCM before they are stored and used by the backend.</p>
      <p>Access in the workspace depends on the person’s role and the relevant application, team or mailbox. Google receives the details needed to send messages and manage interviews. Interview details are shared with the invited recipients. Cloudinary stores CV copies for HireFlow. HireFlow does not sell Google user data, use it for advertising or use it to train general-purpose AI models. Human access by service operators is limited to cases allowed by Google’s policy, such as specific affirmative consent, security or legal obligations.</p>
      <p>HireFlow’s use and transfer of information received from Google APIs adheres to the <a href="https://developers.google.com/terms/api-services-user-data-policy">Google API Services User Data Policy, including the Limited Use requirements</a>.</p>
      <h2>Retention, disconnecting and deletion</h2>
      <p>Disconnect Google in your HireFlow profile. This disables the connection, deletes the stored access and refresh tokens and attempts to revoke access at Google. If revocation cannot be confirmed, remove HireFlow under <a href={googlePermissionsUrl}>Google Account connections</a>. Disconnecting leaves existing HireFlow recruitment records and source data in Google intact. Records already imported can remain available to authorized workspace users.</p>
      <p>HireFlow keeps imported recruitment records while needed for the hiring workflow and any applicable retention obligations. There is no single automatic expiry for all imported records. You can <Link to="/data-deletion">request deletion of data held by HireFlow</Link> without signing in. We verify the request and coordinate with the recruiting organization where appropriate, then explain what can be removed and any applicable retention exceptions. Existing Drive backup copies remain after disabling backups or disconnecting. For a deletion request, the recruiting organization can locate and remove backup copies in its Google Drive. Data in Gmail, Forms, Drive or Calendar is managed separately in Google.</p>
      <h2>Contact</h2>
      <p>For privacy questions, email <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.</p>
    </LegalPage>
  );
}

export function TermsPage() {
  return (
    <LegalPage title="HireFlow Terms of Service">
      <p>HireFlow provides tools for authorized recruiting teams to manage hiring. Access to the workspace is granted by the organization using HireFlow.</p>
      <h2>Accounts and acceptable use</h2>
      <p>Keep your credentials secure and connect only Google accounts and resources you are authorized to use. Use HireFlow for lawful recruitment. Your organization is responsible for providing any applicable applicant notices, obtaining required permissions and handling hiring and retention decisions. Do not upload malicious files or attempt to access another team’s records.</p>
      <h2>Google integrations</h2>
      <p>Google integrations require your authorization and depend on Google services and account permissions. Use the profile settings or your Google Account to disconnect. See the <Link to="/privacy">Privacy Policy</Link> for information on stored data and deletion.</p>
      <h2>Support</h2>
      <p>For service or account questions, email <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.</p>
    </LegalPage>
  );
}

export function DataDeletionPage() {
  return (
    <LegalPage title="Request HireFlow data deletion">
      <p>Recruiters and applicants can request deletion of their data from HireFlow without a workspace account.</p>
      <ol className="list-decimal space-y-3 pl-6">
        <li>Email us from the address you used for HireFlow or for your application, where possible.</li>
        <li>Tell us which organization or job the request relates to, and which records you would like removed. Please do not include passwords, access tokens, identification documents or CV attachments in the initial email.</li>
        <li>We verify the request and reply with next steps. We may need to coordinate with the recruiting organization and identify any data that must be retained.</li>
      </ol>
      <p><a href={deletionEmail}>Send a deletion request to {supportEmail}</a></p>
      <p>You can also remove HireFlow from <a href={googlePermissionsUrl}>Google Account connections</a> to stop access to your Google account. See the <Link to="/privacy">Privacy Policy</Link> for what remains in HireFlow after disconnecting.</p>
    </LegalPage>
  );
}
