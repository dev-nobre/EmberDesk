import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import Topbar from "../../components/layout/Topbar";
import Button from "../../components/ui/Button";
import Select from "../../components/ui/Select";
import Avatar from "../../components/ui/Avatar";
import Pagination from "../../components/ui/Pagination";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import { Table, TableMessage } from "../../components/ui/Table";
import {
  StatusBadge,
  PriorityBadge,
} from "../../components/tickets/TicketBadges";
import NewTicketModal from "../../components/tickets/NewTicketModal";
import {
  TICKET_PRIORITY,
  TICKET_STATUS,
  toOptions,
} from "../../constants/tickets";
import { formatDateTime } from "../../utils/formatDate";
import api from "../../services/api";

const LIMIT = 10;
const columns = [
  "ID",
  "Title",
  "Requester",
  "Status",
  "Priority",
  "Assigned To",
  "Date",
];

export default function Tickets() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ status: "", priority: "" });
  const [showModal, setShowModal] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState({
    key: null,
    tickets: [],
    total: 0,
    pages: 1,
  });
  const navigate = useNavigate();

  const params = new URLSearchParams({ page, limit: LIMIT });
  if (filters.status) params.append("status", filters.status);
  if (filters.priority) params.append("priority", filters.priority);
  const requestKey = `${params}#${reloadCount}`;
  const loading = result.key !== requestKey;
  const { tickets, total, pages } = result;

  useEffect(() => {
    let cancelled = false;
    const query = requestKey.split("#")[0];
    api
      .get(`/tickets?${query}`)
      .then(({ data }) => {
        if (cancelled) return;
        setResult({
          key: requestKey,
          tickets: data.tickets,
          total: data.total,
          pages: data.pages,
        });
      })
      .catch(() => {
        if (!cancelled)
          setResult((current) => ({ ...current, key: requestKey }));
      });
    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  const changeFilter = (field) => (event) => {
    setFilters((current) => ({ ...current, [field]: event.target.value }));
    setPage(1);
  };

  return (
    <div className="flex h-screen flex-col">
      <Topbar title="Tickets" subtitle="View and manage all support tickets." />

      <main className="flex flex-1 flex-col gap-5 overflow-y-auto p-7">
        <div className="flex items-center justify-between gap-3">
          <div className="flex gap-2.5">
            <Select
              aria-label="Filter by status"
              value={filters.status}
              onChange={changeFilter("status")}
              placeholder="All Statuses"
              options={toOptions(TICKET_STATUS)}
            />
            <Select
              aria-label="Filter by priority"
              value={filters.priority}
              onChange={changeFilter("priority")}
              placeholder="All Priorities"
              options={toOptions(TICKET_PRIORITY)}
            />
          </div>
          <Button onClick={() => setShowModal(true)}>
            <Plus size={16} aria-hidden="true" />
            New Ticket
          </Button>
        </div>

        <Table
          caption="Tickets"
          columns={columns}
          footer={
            <Pagination
              page={page}
              pages={pages}
              total={total}
              limit={LIMIT}
              noun="tickets"
              onChange={setPage}
            />
          }
        >
          {loading ? (
            <TableMessage colSpan={columns.length}>
              <Spinner />
            </TableMessage>
          ) : tickets.length === 0 ? (
            <TableMessage colSpan={columns.length}>
              <EmptyState title="No tickets found." />
            </TableMessage>
          ) : (
            tickets.map((ticket) => (
              <tr
                key={ticket._id}
                onClick={() => navigate(`/tickets/${ticket._id}`)}
                className="cursor-pointer transition-colors hover:bg-white/[0.03]"
              >
                <td className="px-5 py-3.5 font-mono text-[13px] text-muted">
                  #{ticket._id.slice(-4).toUpperCase()}
                </td>
                <td className="max-w-60 px-5 py-3.5">
                  <Link
                    to={`/tickets/${ticket._id}`}
                    onClick={(event) => event.stopPropagation()}
                    className="block truncate text-sm font-medium text-fg hover:text-brand"
                  >
                    {ticket.title}
                  </Link>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-2">
                    <Avatar name={ticket.createdBy?.name} />
                    <span className="text-[13px] text-fg">
                      {ticket.createdBy?.name}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <StatusBadge status={ticket.status} />
                </td>
                <td className="px-5 py-3.5">
                  <PriorityBadge priority={ticket.priority} />
                </td>
                <td className="px-5 py-3.5">
                  {ticket.assignedTo ? (
                    <div className="flex items-center gap-2">
                      <Avatar name={ticket.assignedTo.name} tone="brand" />
                      <span className="text-[13px] text-fg">
                        {ticket.assignedTo.name}
                      </span>
                    </div>
                  ) : (
                    <span className="text-[13px] text-muted">Unassigned</span>
                  )}
                </td>
                <td className="whitespace-nowrap px-5 py-3.5 text-[13px] text-muted">
                  {formatDateTime(ticket.createdAt)}
                </td>
              </tr>
            ))
          )}
        </Table>
      </main>

      {showModal && (
        <NewTicketModal
          onClose={() => setShowModal(false)}
          onCreated={() => {
            setShowModal(false);
            setReloadCount((count) => count + 1);
          }}
        />
      )}
    </div>
  );
}
