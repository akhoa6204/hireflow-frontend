import { InboxReplyDialog } from "./InboxReplyDialog";
import { MailboxPanel } from "./MailboxPanel";
import { MailThreadPanel } from "./MailThreadPanel";
import { useInboxMessages } from "./useInboxMessages";

export function InboxMessages() {
  const model = useInboxMessages();

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(14rem,1fr)_minmax(0,2fr)]">
      <MailboxPanel model={model} />
      <MailThreadPanel model={model} />
      {model.reply && <InboxReplyDialog key={model.reply.id} model={model} />}
    </div>
  );
}
