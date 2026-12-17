import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";
import Topbar from "../../components/layout/Topbar";
import Button from "../../components/ui/Button";
import Badge from "../../components/ui/Badge";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import { Table, TableMessage } from "../../components/ui/Table";
import {
  StatusBadge,
  PriorityBadge,
} from "../../components/tickets/TicketBadges";
import CustomerFormModal from "../../components/customers/CustomerFormModal";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import { isAdminRole } from "../../constants/roles";
import { ASSET_STATUS, ASSET_TYPE } from "../../constants/assets";
import { timeAgo } from "../../utils/formatDate";
import api from "../../services/api";

const ticketColumns = ["#", "Title", "Status", "Priority", "Updated"];

function Panel({ title, action, children }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold text-fg">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export default function CustomerDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const showToast = useToast();
  const [data, setData] = useState({ key: null });
  const [editing, setEditing] = useState(false);
  const admin = isAdminRole(user.role);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      api.get(`/customers/${id}`),
      api.get("/tickets", { params: { customer: id, limit: 10 } }),
      api.get("/assets", { params: { customer: id } }),
    ])
      .then(([customer, tickets, assets]) => {
        if (cancelled) return;
        setData({
          key: id,
          customer: customer.data,
          tickets: tickets.data.tickets,
          ticketCounts: tickets.data.counts,
          assets: assets.data,
        });
      })
      .catch(() => {
        if (!cancelled) setData({ key: id, customer: null });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const { customer, tickets, ticketCounts, assets } = data;

  const toggleActive = async () => {
    try {
      const { data: updated } = await api.patch(`/customers/${id}`, {
        active: !customer.active,
      });
      setData((current) => ({
        ...current,
        customer: { ...current.customer, ...updated },
      }));
      showToast(
        updated.active ? "Customer reactivated" : "Customer deactivated",
      );
    } catch {
      showToast("Could not update the customer", "error");
    }
  };

  if (data.key !== id) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="flex h-screen flex-col">
        <Topbar title="Customer" />
        <EmptyState
          title="Customer not found."
          action={
            <Link
              to="/customers"
              className="text-sm text-brand hover:underline"
            >
              Back to customers
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col">
      <Topbar
        title={customer.name}
        subtitle={[customer.email, customer.phone].filter(Boolean).join(" · ")}
      />

      <main className="flex flex-1 flex-col gap-6 overflow-y-auto p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/customers"
            className="flex w-fit items-center gap-1.5 text-[13px] text-muted hover:text-fg"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            All customers
          </Link>
          <div className="flex items-center gap-2.5">
            <Badge tone={customer.active ? "success" : "neutral"}>
              {customer.active ? "Active" : "Inactive"}
            </Badge>
            {admin && (
              <>
                <Button variant="secondary" size="sm" onClick={toggleActive}>
                  {customer.active ? "Deactivate" : "Reactivate"}
                </Button>
                <Button size="sm" onClick={() => setEditing(true)}>
                  <Pencil size={14} aria-hidden="true" />
                  Edit
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
          <Panel
            title={`Tickets (${ticketCounts?.all ?? 0})`}
            action={
              <Link
                to={`/tickets?customer=${id}`}
                className="text-[13px] text-brand hover:underline"
              >
                View all →
              </Link>
            }
          >
            <Table
              caption={`Tickets of ${customer.name}`}
              columns={ticketColumns}
            >
              {tickets.length === 0 ? (
                <TableMessage colSpan={ticketColumns.length}>
                  <EmptyState title="No tickets yet." />
                </TableMessage>
              ) : (
                tickets.map((ticket) => (
                  <tr key={ticket._id}>
                    <td className="px-5 py-3.5 font-mono text-[13px] text-muted">
                      #{ticket.number}
                    </td>
                    <td className="max-w-64 px-5 py-3.5">
                      <Link
                        to={`/tickets/${ticket._id}`}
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
                    <td className="whitespace-nowrap px-5 py-3.5 text-[13px] text-muted">
                      {timeAgo(ticket.updatedAt)}
                    </td>
                  </tr>
                ))
              )}
            </Table>
          </Panel>

          <div className="flex flex-col gap-6">
            {customer.agents && (
              <Panel title="Agents">
                <ul className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-4">
                  {customer.agents.length === 0 ? (
                    <li className="text-[13px] text-muted">
                      No agent linked. Link agents on the Team page.
                    </li>
                  ) : (
                    customer.agents.map((agent) => (
                      <li key={agent._id} className="text-[13px] text-fg">
                        {agent.name}
                        {!agent.active && (
                          <span className="text-muted"> (inactive)</span>
                        )}
                      </li>
                    ))
                  )}
                </ul>
              </Panel>
            )}

            <Panel title={`Assets (${assets.length})`}>
              <ul className="flex flex-col divide-y divide-line rounded-xl border border-line bg-surface">
                {assets.length === 0 ? (
                  <li className="p-4 text-[13px] text-muted">No assets yet.</li>
                ) : (
                  assets.map((asset) => (
                    <li
                      key={asset._id}
                      className="flex items-center justify-between gap-2 p-4"
                    >
                      <span className="flex flex-col">
                        <span className="text-[13px] font-medium text-fg">
                          {asset.name}
                        </span>
                        <span className="text-xs text-muted">
                          {ASSET_TYPE[asset.type]?.label}
                        </span>
                      </span>
                      <Badge tone={ASSET_STATUS[asset.status]?.tone}>
                        {ASSET_STATUS[asset.status]?.label}
                      </Badge>
                    </li>
                  ))
                )}
              </ul>
            </Panel>
          </div>
        </div>
      </main>

      {editing && (
        <CustomerFormModal
          customer={customer}
          onClose={() => setEditing(false)}
          onSaved={(updated) => {
            setEditing(false);
            setData((current) => ({
              ...current,
              customer: { ...current.customer, ...updated },
            }));
          }}
        />
      )}
    </div>
  );
}
