import { useState } from "react";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";
import Textarea from "../ui/Textarea";
import { formatDateTime } from "../../utils/formatDate";
import { useTranslation } from "../../hooks/useTranslation";

export default function TicketComments({ comments, onAdd }) {
  const { t, locale } = useTranslation();
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    const added = await onAdd(body);
    setSaving(false);
    if (added) setBody("");
  };

  return (
    <section aria-labelledby="comments-title" className="flex flex-col gap-4">
      <h2 id="comments-title" className="text-sm font-semibold text-fg">
        {t("tickets.comments.title", { count: comments.length })}
      </h2>

      {comments.length === 0 ? (
        <p className="text-[13px] text-muted">{t("tickets.comments.empty")}</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {comments.map((comment) => (
            <li
              key={comment._id}
              className="flex gap-3 rounded-xl border border-line bg-surface p-4"
            >
              <Avatar name={comment.author?.name} />
              <div className="flex min-w-0 flex-col gap-1">
                <p className="text-[13px] text-muted">
                  <span className="font-medium text-fg">
                    {comment.author?.name}
                  </span>{" "}
                  · {formatDateTime(comment.createdAt, locale)}
                </p>
                <p className="text-sm break-words whitespace-pre-wrap text-fg">
                  {comment.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <Textarea
          label={t("tickets.comments.add")}
          required
          rows={3}
          maxLength={5000}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          hint={t("common.sensitiveHint")}
        />
        <div className="flex justify-end">
          <Button type="submit" disabled={saving || !body.trim()}>
            {saving
              ? t("tickets.comments.sending")
              : t("tickets.comments.submit")}
          </Button>
        </div>
      </form>
    </section>
  );
}
