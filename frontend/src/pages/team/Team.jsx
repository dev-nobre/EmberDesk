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
import { MANAGEABLE_ROLES, isAdminRole } from "../../constants/roles";
import api from "../../services/api";
import { useTranslation } from "../../hooks/useTranslation";

const columnKeys = ["member", "role", "customers", "status"];

export default function Team() {
  const { user: actor } = useAuth();
  const { t } = useTranslation();
  const columns = [...columnKeys.map((key) => t(`team.columns.${key}`)), ""];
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
        <Topbar title={t("team.title")} />
        <EmptyState
          title={t("team.noAccess")}
          description={t("team.noAccessHint")}
        />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col">
      <Topbar title={t("team.title")} subtitle={t("team.subtitle")} />

      <main className="flex flex-1 flex-col gap-5 overflow-y-auto p-7">
        <div className="flex justify-end">
          <Button onClick={() => setModal({ user: null })}>
            <Plus size={16} aria-hidden="true" />
            {t("team.new")}
          </Button>
        </div>

        <Table caption={t("team.members")} columns={columns}>
          {loading ? (
            <TableMessage colSpan={columns.length}>
              <Spinner />
            </TableMessage>
          ) : users.length === 0 ? (
            <TableMessage colSpan={columns.length}>
              <EmptyState title={t("team.empty")} />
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
                          <span className="text-muted"> {t("team.you")}</span>
                        )}
                      </span>
                      <span className="text-[13px] text-muted">
                        {member.email}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-[13px] text-fg">
                  {t(`roles.${member.role}`)}
                </td>
                <td className="px-5 py-3.5 text-[13px] text-muted">
                  {member.role === "agent"
                    ? t("team.linked", { count: member.customers.length })
                    : t("team.allCustomers")}
                </td>
                <td className="px-5 py-3.5">
                  <Badge tone={member.active ? "success" : "neutral"}>
                    {member.active ? t("common.active") : t("common.inactive")}
                  </Badge>
                </td>
                <td className="px-5 py-3.5 text-right">
                  {canEdit(member) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setModal({ user: member })}
                      aria-label={t("team.editNamed", { name: member.name })}
                    >
                      {t("common.edit")}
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
