import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import Topbar from "../../components/layout/Topbar";
import Button from "../../components/ui/Button";
import Avatar from "../../components/ui/Avatar";
import Badge from "../../components/ui/Badge";
import Pagination from "../../components/ui/Pagination";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import { Table, TableMessage } from "../../components/ui/Table";
import CustomerFormModal from "../../components/customers/CustomerFormModal";
import { useAuth } from "../../hooks/useAuth";
import { isAdminRole } from "../../constants/roles";
import { matchesQuery } from "../../utils/search";
import { formatDateTime } from "../../utils/formatDate";
import api from "../../services/api";
import { useTranslation } from "../../hooks/useTranslation";

const LIMIT = 10;
const columnKeys = ["customer", "phone", "openTickets", "status", "created"];

export default function Customers() {
  const { user } = useAuth();
  const { t, locale } = useTranslation();
  const columns = columnKeys.map((key) => t(`customers.columns.${key}`));
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState({ key: null, customers: [] });
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();

  const loading = result.key !== reloadCount;

  useEffect(() => {
    let cancelled = false;
    api
      .get("/customers")
      .then(({ data }) => {
        if (!cancelled) setResult({ key: reloadCount, customers: data });
      })
      .catch(() => {
        if (!cancelled)
          setResult((current) => ({ ...current, key: reloadCount }));
      });
    return () => {
      cancelled = true;
    };
  }, [reloadCount]);

  const filtered = result.customers.filter((customer) =>
    matchesQuery(query, [customer.name, customer.email, customer.phone]),
  );
  const pages = Math.max(1, Math.ceil(filtered.length / LIMIT));
  const visible = filtered.slice((page - 1) * LIMIT, page * LIMIT);

  return (
    <div className="flex h-screen flex-col">
      <Topbar title={t("customers.title")} subtitle={t("customers.subtitle")} />

      <main className="flex flex-1 flex-col gap-5 overflow-y-auto p-7">
        <div className="flex items-center justify-between gap-3">
          <div className="relative">
            <Search
              size={15}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              aria-label={t("customers.search")}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              placeholder={t("customers.searchPlaceholder")}
              className="w-80 rounded-lg border border-line bg-surface py-2 pr-3 pl-9 text-[13px] text-fg outline-none placeholder:text-muted focus:border-brand"
            />
          </div>
          {isAdminRole(user.role) && (
            <Button onClick={() => setShowModal(true)}>
              <Plus size={16} aria-hidden="true" />
              {t("customers.new")}
            </Button>
          )}
        </div>

        <Table
          caption={t("customers.title")}
          columns={columns}
          footer={
            <Pagination
              page={page}
              pages={pages}
              total={filtered.length}
              limit={LIMIT}
              onChange={setPage}
            />
          }
        >
          {loading ? (
            <TableMessage colSpan={columns.length}>
              <Spinner />
            </TableMessage>
          ) : visible.length === 0 ? (
            <TableMessage colSpan={columns.length}>
              <EmptyState title={t("customers.empty")} />
            </TableMessage>
          ) : (
            visible.map((customer) => (
              <tr
                key={customer._id}
                onClick={() => navigate(`/customers/${customer._id}`)}
                className="cursor-pointer transition-colors hover:bg-white/[0.03]"
              >
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar name={customer.name} size="md" />
                    <div className="flex min-w-0 flex-col">
                      <Link
                        to={`/customers/${customer._id}`}
                        onClick={(event) => event.stopPropagation()}
                        className="truncate text-sm font-medium text-fg hover:text-brand"
                      >
                        {customer.name}
                      </Link>
                      <span className="truncate text-[13px] text-muted">
                        {customer.email ?? "—"}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5 text-[13px] text-muted">
                  {customer.phone ?? "—"}
                </td>
                <td className="px-5 py-3.5 text-[13px] text-fg">
                  {customer.openTickets}
                </td>
                <td className="px-5 py-3.5">
                  <Badge tone={customer.active ? "success" : "neutral"}>
                    {customer.active
                      ? t("common.active")
                      : t("common.inactive")}
                  </Badge>
                </td>
                <td className="whitespace-nowrap px-5 py-3.5 text-[13px] text-muted">
                  {formatDateTime(customer.createdAt, locale)}
                </td>
              </tr>
            ))
          )}
        </Table>
      </main>

      {showModal && (
        <CustomerFormModal
          onClose={() => setShowModal(false)}
          onSaved={() => {
            setShowModal(false);
            setReloadCount((count) => count + 1);
          }}
        />
      )}
    </div>
  );
}
