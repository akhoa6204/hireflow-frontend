import { GoogleConnectionPanel } from "./GoogleConnectionPanel";
import { PasswordPanel } from "./PasswordPanel";
import { PersonalInfoPanel } from "./PersonalInfoPanel";
import { ProfileHeader } from "./ProfileHeader";
import { useProfile } from "./useProfile";

export function Profile() {
  const model = useProfile();
  return (
    <div className="grid gap-6">
      <ProfileHeader model={model} />
      <div className={`grid items-start gap-6 ${model.canConnect ? "lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]" : ""}`}>
        {model.canConnect && <GoogleConnectionPanel model={model} />}
        <div className={`grid items-start gap-6 ${model.canConnect ? "" : "lg:grid-cols-2"}`}>
          <PersonalInfoPanel model={model} />
          <PasswordPanel model={model} />
        </div>
      </div>
    </div>
  );
}
