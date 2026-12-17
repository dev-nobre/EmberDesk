import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import Topbar from "../../components/layout/Topbar";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import {
  StatusBadge,
  PriorityBadge,
} from "../../components/tickets/TicketBadges";
import CategoryTag from "../../components/tickets/CategoryTag";
import TicketProperties from "../../components/tickets/TicketProperties";
import TicketComments from "../../components/tickets/TicketComments";
import TicketRating from "../../components/tickets/TicketRating";
import { useToast } from "../../hooks/useToast";
import { formatDateTime } from "../../utils/formatDate";
import api from "../../services/api";

function Info({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="text-[13px] text-fg">{children}</dd>
    </div>
  );
}

export default function TicketDetail() {
  const { id } = useParams();
  const [result, setResult] = useState({ key: null, ticket: null });
  const showToast = useToast();

  const loading = result.key !== id;
  const { ticket } = result;

  useEffect(() => {
    let cancelled = false;
    api
      .get(`/tickets/${id}`)
      .then(({ data }) => {
        if (!cancelled) setResult({ key: id, ticket: data });
      })
      .catch(() => {
        if (!cancelled) setResult({ key: id, ticket: null });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const replaceTicket = (data) => setResult({ key: id, ticket: data });

  const request = async (call, message) => {
    try {
      const { data } = await call();
      showToast(message);
      return data;
    } catch (error) {
      showToast(
        error.response?.data?.message ?? "Something went wrong",
        "error",
      );
      return null;
    }
  };

  const update = async (changes) => {
    const data = await request(
      () => api.patch(`/tickets/${id}`, changes),
      "Ticket updated",
    );
    if (data) replaceTicket(data);
  };

  const assume = async () => {
    const data = await request(
      () => api.post(`/tickets/${id}/assume`),
      "You are now handling this ticket",
    );
    if (data) replaceTicket(data);
  };

  const addComment = async (body) => {
    const comment = await request(
      () => api.post(`/tickets/${id}/comments`, { body }),
      "Comment added",
    );
    if (!comment) return false;
    const { data } = await api.get(`/tickets/${id}`);
    replaceTicket(data);
    return true;
  };

  const rate = async (rating) => {
    const data = await request(
      () => api.post(`/tickets/${id}/rate`, rating),
      "Thanks for the rating",
    );
    if (data) replaceTicket({ ...ticket, rating: data.rating });
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="flex h-screen flex-col">
        <Topbar title="Ticket" />
        <EmptyState
          title="Ticket not found."
          action={
            <Link to="/tickets" className="text-sm text-brand hover:underline">
              Back to tickets
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col">
      <Topbar
        title={`#${ticket.number} ${ticket.title}`}
        subtitle={`Opened by ${ticket.createdBy?.name} on ${formatDateTime(ticket.createdAt)}`}
      />

      <main className="flex flex-1 flex-col gap-5 overflow-y-auto p-7">
        <Link
          to="/tickets"
          className="flex w-fit items-center gap-1.5 text-[13px] text-muted hover:text-fg"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          All tickets
        </Link>

        <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
          <div className="flex flex-col gap-6">
            <section className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={ticket.status} />
                <PriorityBadge priority={ticket.priority} />
                <CategoryTag category={ticket.category} />
              </div>
              <p className="text-sm break-words whitespace-pre-wrap text-fg">
                {ticket.description}
              </p>
              <dl className="grid grid-cols-2 gap-3 border-t border-line pt-4 sm:grid-cols-3">
                <Info label="Customer">{ticket.customer?.name}</Info>
                <Info label="Asset">{ticket.asset?.name ?? "—"}</Info>
                <Info label="Requester">{ticket.createdBy?.name}</Info>
                <Info label="First response">
                  {ticket.firstResponseAt
                    ? formatDateTime(ticket.firstResponseAt)
                    : "—"}
                </Info>
                <Info label="Resolved">
                  {ticket.resolvedAt ? formatDateTime(ticket.resolvedAt) : "—"}
                </Info>
              </dl>
            </section>

            {ticket.status === "resolved" && (
              <TicketRating
                key={ticket.rating?.score ?? "unrated"}
                rating={ticket.rating}
                onRate={rate}
              />
            )}

            <TicketComments comments={ticket.comments} onAdd={addComment} />
          </div>

          <aside>
            <TicketProperties
              ticket={ticket}
              onUpdate={update}
              onAssume={assume}
            />
          </aside>
        </div>
      </main>
    </div>
  );
}
