import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Topbar from "../../components/layout/Topbar";
import Button from "../../components/ui/Button";
import Avatar from "../../components/ui/Avatar";
import Badge from "../../components/ui/Badge";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import { Table, TableMessage } from "../../components/ui/Table";
import UserFormModal from "../../components/team/UserFormModal";
import { useAuth } from "../../hooks/useAuth";
import {
  MANAGEABLE_ROLES,
  ROLE_LABELS,
  isAdminRole,
} from "../../constants/roles";
import api from "../../services/api";

const columns = ["Member", "Role", "Customers", "Status", ""];

export default function Team() {
  const { user: actor } = useAuth();
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState({ key: null, users: [], customers: [] });
  const [modal, setModal] = useState(null);

  const allowed = isAdminRole(actor.role);
  const loading = allowed && result.key !== reloadCount;
  const { users, customers } = result;

  useEffect(() => {
    if (!allowed) return undefined;
    let cancelled = false;
    Promise.all([api.get("/users"), api.get("/customers")])
      .then(([usersResponse, customersResponse]) => {
        if (cancelled) return;
        setResult({
          key: reloadCount,
          users: usersResponse.data,
          customers: customersResponse.data,
        });
      })
      .catch(() => {
        if (!cancelled)
          setResult((current) => ({ ...current, key: reloadCount }));
      });
    return () => {
      cancelled = true;
    };
  }, [allowed, reloadCount]);

  const canEdit = (member) =>
    member._id !== actor._id &&
    MANAGEABLE_ROLES[actor.role].includes(member.role);

  const closeAndReload = () => {
    setModal(null);
    setReloadCount((count) => count + 1);
  };

  if (!allowed) {
    return (
      <div className="flex h-screen flex-col">
        <Topbar title="Team" />
        <EmptyState
          title="Only admins can manage the team."
          description="Ask an admin if you need access changes."
        />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col">
      <Topbar
        title="Team"
        subtitle="Members, roles and the customers they handle."
      />

      <main className="flex flex-1 flex-col gap-5 overflow-y-auto p-7">
        <div className="flex justify-end">
          <Button onClick={() => setModal({ user: null })}>
            <Plus size={16} aria-hidden="true" />
            New Member
          </Button>
        </div>

        <Table caption="Team members" columns={columns}>
          {loading ? (
            <TableMessage colSpan={columns.length}>
              <Spinner />
            </TableMessage>
          ) : users.length === 0 ? (
            <TableMessage colSpan={columns.length}>
              <EmptyState title="No members found." />
            </TableMessage>
          ) : (
            users.map((member) => (
              <tr key={member._id}>
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar name={member.name} size="md" />
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-fg">
                        {member.name}
                        {member._id === actor._id && (
                          <span className="text-muted"> (you)</span>
                        )}
                      </span>
                      <span className="text-[13px] text-muted">
                        {member.email}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-[13px] text-fg">
                  {ROLE_LABELS[member.role]}
                </td>
                <td className="px-5 py-3.5 text-[13px] text-muted">
                  {member.role === "agent"
                    ? `${member.customers.length} linked`
                    : "All"}
                </td>
                <td className="px-5 py-3.5">
                  <Badge tone={member.active ? "success" : "neutral"}>
                    {member.active ? "Active" : "Inactive"}
                  </Badge>
                </td>
                <td className="px-5 py-3.5 text-right">
                  {canEdit(member) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setModal({ user: member })}
                      aria-label={`Edit ${member.name}`}
                    >
                      Edit
                    </Button>
                  )}
                </td>
              </tr>
            ))
          )}
        </Table>
      </main>

      {modal && (
        <UserFormModal
          user={modal.user}
          customers={customers}
          onClose={() => setModal(null)}
          onSaved={closeAndReload}
        />
      )}
    </div>
  );
}
