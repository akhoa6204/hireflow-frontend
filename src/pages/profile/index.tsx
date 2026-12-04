import { GoogleConnectionPanel } from "./GoogleConnectionPanel";
import { PasswordPanel } from "./PasswordPanel";
import { PersonalInfoPanel } from "./PersonalInfoPanel";
import { ProfileHeader } from "./ProfileHeader";
import { useProfile } from "./useProfile";

export function Profile() {
  const model = useProfile();
  return (
    <div className="mx-auto grid max-w-5xl gap-5">
      <ProfileHeader model={model} />
      {model.canConnect && <GoogleConnectionPanel model={model} />}
      <PersonalInfoPanel model={model} />
      <PasswordPanel model={model} />
    </div>
  );
}
