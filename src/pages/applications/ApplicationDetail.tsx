import { useApplicationDetail } from "./useApplicationDetail";
import { CandidateHistory } from "./CandidateHistory";
import { CandidateInterviewForm } from "./CandidateInterviewForm";
import { CandidateProposals } from "./CandidateProposals";
import { CandidatePipeline } from "./CandidatePipeline";
import { CandidateCustomAnswers } from "./CandidateCustomAnswers";
import { CandidateIntakeSources } from "./CandidateIntakeSources";
import { CandidateInterviewFeedback } from "./CandidateInterviewFeedback";
import { CandidateProfile } from "./CandidateProfile";
import { ApplicationEmail } from "./ApplicationEmail";
import { list } from "../../lib/format";
import {
  Data, Head,
  Pill
} from "../../components/ui";
export function ApplicationDetail() {
  const { q, a, mode, setMode, saveProfile, transferOwner, reviewProposal, scheduleInterview, getPermissions, email, pipeline } = useApplicationDetail();
  return (
    <>

      <Data q={q}>
        {(r) => {
          const { isLead, edit, transferOptions, hasPipelineActions, latestAnswers } = getPermissions(r);
          return (
            <>
              <Head
                title={r.candidate?.fullName}
                sub={`${r.job?.title} · ${r.candidate?.normalizedEmail}`}
              >
                <Pill v={r.status} />
              </Head>
              <CandidateProfile r={r} edit={edit} busy={a.busy} saveProfile={saveProfile} />
              <CandidateInterviewFeedback interviews={list(r.interviews)} />
              <CandidateIntakeSources intakes={list(r.intakes)} />
              {latestAnswers.size > 0 && (
                <CandidateCustomAnswers answers={latestAnswers} />
              )}
              {edit && (hasPipelineActions || transferOptions.length > 0) && (
                <CandidatePipeline pipeline={pipeline} transferOptions={transferOptions} busy={a.busy} transferOwner={transferOwner} />
              )}
              <CandidateProposals proposals={list(r.proposals)} isLead={isLead} busy={a.busy} reviewProposal={reviewProposal} />
              {edit && r.status === "INTERVIEW" && (
                <CandidateInterviewForm mode={mode} setMode={setMode} busy={a.busy} scheduleInterview={scheduleInterview} />
              )}
              {edit && (
                <ApplicationEmail email={email} interviews={list(r.interviews)} busy={a.busy} />
              )}
              <CandidateHistory entries={list(r.histories)} />
            </>
          );
        }}
      </Data>
    </>
  );
}
