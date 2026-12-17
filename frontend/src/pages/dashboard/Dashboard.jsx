import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle,
  Clock,
  Flame,
  Inbox,
  Ticket,
  Timer,
  UserCheck,
} from "lucide-react";
import Topbar from "../../components/layout/Topbar";
import Avatar from "../../components/ui/Avatar";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import { Table, TableMessage } from "../../components/ui/Table";
import StatCard from "../../components/dashboard/StatCard";
import {
  StatusBadge,
  PriorityBadge,
} from "../../components/tickets/TicketBadges";
import { formatDuration, timeAgo } from "../../utils/formatDate";
import { useTranslation } from "../../hooks/useTranslation";
import api from "../../services/api";

const columnKeys = [
  "number",
  "title",
  "status",
  "priority",
  "assignee",
  "updated",
];

export default function Dashboard() {
  const [data, setData] = useState({ loaded: false, stats: {}, tickets: [] });
  const navigate = useNavigate();
  const { t } = useTranslation();
  const columns = columnKeys.map((key) => t(`tickets.columns.${key}`));

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.get("/tickets/stats"), api.get("/tickets?limit=8")])
      .then(([stats, recent]) => {
        if (cancelled) return;
        setData({
          loaded: true,
          stats: stats.data,
          tickets: recent.data.tickets,
        });
      })
      .catch(() => {
        if (!cancelled) setData((current) => ({ ...current, loaded: true }));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const { loaded, stats, tickets } = data;

  return (
    <div className="flex h-screen flex-col">
      <Topbar title={t("dashboard.title")} subtitle={t("dashboard.subtitle")} />

      <main className="flex flex-1 flex-col gap-6 overflow-y-auto p-7">
        <section
          aria-label={t("dashboard.statistics")}
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <StatCard
            icon={Ticket}
            label={t("dashboard.total")}
            value={stats.total}
            sub={t("dashboard.totalSub")}
            tone="neutral"
            to="/tickets"
          />
          <StatCard
            icon={AlertCircle}
            label={t("dashboard.open")}
            value={stats.open}
            sub={t("dashboard.openSub")}
            tone="danger"
            to="/tickets?status=open"
          />
          <StatCard
            icon={Clock}
            label={t("dashboard.inProgress")}
            value={stats.in_progress}
            sub={t("dashboard.inProgressSub")}
            tone="warning"
            to="/tickets?status=in_progress"
          />
          <StatCard
            icon={CheckCircle}
            label={t("dashboard.resolvedToday")}
            value={stats.resolvedToday}
            sub={t("dashboard.resolvedTodaySub", {
              count: stats.resolved ?? 0,
            })}
            tone="success"
            to="/tickets?status=resolved"
          />
          <StatCard
            icon={Inbox}
            label={t("dashboard.unassigned")}
            value={stats.unassigned}
            sub={t("dashboard.unassignedSub")}
            tone="brand"
            to="/tickets?assignedTo=none"
          />
          <StatCard
            icon={UserCheck}
            label={t("dashboard.mine")}
            value={stats.mine}
            sub={t("dashboard.pendingSub")}
            tone="neutral"
            to="/tickets?assignedTo=me"
          />
          <StatCard
            icon={Flame}
            label={t("dashboard.critical")}
            value={stats.critical}
            sub={t("dashboard.pendingSub")}
            tone="danger"
            to="/tickets?priority=critical"
          />
          <StatCard
            icon={Timer}
            label={t("dashboard.firstResponse")}
            value={formatDuration(stats.firstResponseMinutes)}
            sub={t("dashboard.firstResponseSub")}
            tone="neutral"
          />
        </section>

        <section aria-labelledby="recent-title" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 id="recent-title" className="text-[15px] font-semibold text-fg">
              {t("dashboard.recent")}
            </h2>
            <Link
              to="/tickets"
              className="text-[13px] text-brand hover:underline"
            >
              {t("dashboard.viewAll")}
            </Link>
          </div>

          <Table caption={t("dashboard.recent")} columns={columns}>
            {!loaded ? (
              <TableMessage colSpan={columns.length}>
                <Spinner />
              </TableMessage>
            ) : tickets.length === 0 ? (
              <TableMessage colSpan={columns.length}>
                <EmptyState title={t("dashboard.noTickets")} />
              </TableMessage>
            ) : (
              tickets.map((ticket) => (
                <tr
                  key={ticket._id}
                  onClick={() => navigate(`/tickets/${ticket._id}`)}
                  className="cursor-pointer transition-colors hover:bg-white/[0.03]"
                >
                  <td className="px-5 py-3.5 font-mono text-[13px] text-muted">
                    #{ticket.number}
                  </td>
                  <td className="max-w-72 px-5 py-3.5">
                    <Link
                      to={`/tickets/${ticket._id}`}
                      onClick={(event) => event.stopPropagation()}
                      className="block truncate text-sm font-medium text-fg hover:text-brand"
                    >
                      {ticket.title}
                    </Link>
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={ticket.status} />
                  </td>
                  <td className="px-5 py-3.5">
                    <PriorityBadge priority={ticket.priority} />
                  </td>
                  <td className="px-5 py-3.5">
                    {ticket.assignedTo ? (
                      <span className="flex items-center gap-2 text-[13px] text-fg">
                        <Avatar name={ticket.assignedTo.name} tone="brand" />
                        {ticket.assignedTo.name}
                      </span>
                    ) : (
                      <span className="text-[13px] text-muted">
                        {t("common.unassigned")}
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-[13px] text-muted">
                    {timeAgo(ticket.updatedAt, t)}
                  </td>
                </tr>
              ))
            )}
          </Table>
        </section>
      </main>
    </div>
  );
}
