import { useEffect, useState } from "react";
import api from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import { useCategories } from "../../hooks/useCategories";
import {
  TICKET_PRIORITY,
  TICKET_STATUS,
  toOptions,
} from "../../constants/tickets";
import Select from "../ui/Select";
import Button from "../ui/Button";
import Avatar from "../ui/Avatar";
import CategoryPicker from "./CategoryPicker";

const isAdminRole = (role) => ["super_admin", "admin"].includes(role);

// Admins pick any eligible person; agents can only take the ticket themselves.
function useAssignees(customerId, enabled) {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    api
      .get("/users")
      .then(({ data }) => {
        if (cancelled) return;
        setUsers(
          data.filter(
            (user) =>
              user.active &&
              (isAdminRole(user.role) || user.customers.includes(customerId)),
          ),
        );
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [customerId, enabled]);

  return users;
}

export default function TicketProperties({ ticket, onUpdate, onAssume }) {
  const { user } = useAuth();
  const admin = isAdminRole(user.role);
  const categories = useCategories();
  const assignees = useAssignees(ticket.customer._id, admin);
  const assignedToMe = ticket.assignedTo?._id === user._id;

  const change = (field) => (event) =>
    onUpdate({ [field]: event.target.value || null });

  return (
    <section
      aria-label="Ticket properties"
      className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-5"
    >
      <Select
        label="Status"
        value={ticket.status}
        onChange={change("status")}
        options={toOptions(TICKET_STATUS)}
      />
      <Select
        label="Priority"
        value={ticket.priority}
        onChange={change("priority")}
        options={toOptions(TICKET_PRIORITY)}
      />
      <CategoryPicker
        categories={categories}
        value={ticket.category?._id ?? ""}
        onChange={(category) => onUpdate({ category: category?._id ?? null })}
      />

      {admin ? (
        <Select
          label="Assigned to"
          value={ticket.assignedTo?._id ?? ""}
          onChange={change("assignedTo")}
          placeholder="Unassigned"
          options={assignees.map((person) => ({
            value: person._id,
            label: person.name,
          }))}
        />
      ) : (
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-muted">
            Assigned to
          </span>
          {ticket.assignedTo ? (
            <span className="flex items-center gap-2 text-sm text-fg">
              <Avatar name={ticket.assignedTo.name} tone="brand" />
              {ticket.assignedTo.name}
            </span>
          ) : (
            <span className="text-sm text-muted">Unassigned</span>
          )}
        </div>
      )}

      {!assignedToMe && ticket.status !== "resolved" && (
        <Button variant="secondary" onClick={onAssume}>
          Assume ticket
        </Button>
      )}
    </section>
  );
}
