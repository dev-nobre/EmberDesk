import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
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
import CategoryTag from "../../components/tickets/CategoryTag";
import StatusTabs from "../../components/tickets/StatusTabs";
import TicketSearch from "../../components/tickets/TicketSearch";
import NewTicketModal from "../../components/tickets/NewTicketModal";
import { TICKET_PRIORITY, toOptions } from "../../constants/tickets";
import { useCategories } from "../../hooks/useCategories";
import { useCustomers } from "../../hooks/useCustomers";
import { categoryOptions } from "../../utils/categories";
import { formatDateTime } from "../../utils/formatDate";
import { useTranslation } from "../../hooks/useTranslation";
import api from "../../services/api";

const LIMIT = 10;
const FILTERS = [
  "status",
  "priority",
  "category",
  "assignedTo",
  "customer",
  "q",
];
const columnKeys = [
  "number",
  "title",
  "category",
  "requester",
  "status",
  "priority",
  "assignee",
  "date",
];

export default function Tickets() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { t, locale } = useTranslation();
  const columns = columnKeys.map((key) => t(`tickets.columns.${key}`));
  const assigneeOptions = [
    { value: "me", label: t("tickets.assignedToMe") },
    { value: "none", label: t("common.unassigned") },
  ];
  const [showModal, setShowModal] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState({
    key: null,
    tickets: [],
    total: 0,
    pages: 1,
    counts: null,
  });
  const categories = useCategories();
  const customers = useCustomers();
  const navigate = useNavigate();

  const filters = Object.fromEntries(
    FILTERS.map((name) => [name, searchParams.get(name) ?? ""]),
  );
  const page = Number(searchParams.get("page")) || 1;

  const params = new URLSearchParams({ page, limit: LIMIT });
  for (const name of FILTERS) {
    if (filters[name]) params.append(name, filters[name]);
  }
  const requestKey = `${params}#${reloadCount}`;
  const loading = result.key !== requestKey;
  const { tickets, total, pages, counts } = result;

  useEffect(() => {
    let cancelled = false;
    const query = requestKey.split("#")[0];
    api
      .get(`/tickets?${query}`)
      .then(({ data }) => {
        if (cancelled) return;
        setResult({ key: requestKey, ...data });
      })
      .catch(() => {
        if (!cancelled)
          setResult((current) => ({ ...current, key: requestKey }));
      });
    return () => {
      cancelled = true;
    };
  }, [requestKey]);

  const setParams = (changes) =>
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      for (const [name, value] of Object.entries(changes)) {
        if (value) next.set(name, value);
        else next.delete(name);
      }
      if (!("page" in changes)) next.delete("page");
      return next;
    });

  const changeFilter = (name) => (event) =>
    setParams({ [name]: event.target.value });

  return (
    <div className="flex h-screen flex-col">
      <Topbar title={t("tickets.title")} subtitle={t("tickets.subtitle")} />

      <main className="flex flex-1 flex-col gap-5 overflow-y-auto p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2.5">
            <TicketSearch
              key={filters.q}
              query={filters.q}
              onSearch={(q) => setParams({ q })}
            />
            <Select
              aria-label={t("tickets.filterPriority")}
              value={filters.priority}
              onChange={changeFilter("priority")}
              placeholder={t("tickets.allPriorities")}
              options={toOptions(TICKET_PRIORITY, t, "ticketPriority")}
            />
            <Select
              aria-label={t("tickets.filterCategory")}
              value={filters.category}
              onChange={changeFilter("category")}
              placeholder={t("tickets.allCategories")}
              options={categoryOptions(categories)}
            />
            <Select
              aria-label={t("tickets.filterCustomer")}
              value={filters.customer}
              onChange={changeFilter("customer")}
              placeholder={t("tickets.allCustomers")}
              options={customers.map((customer) => ({
                value: customer._id,
                label: customer.name,
              }))}
            />
            <Select
              aria-label={t("tickets.filterAssignee")}
              value={filters.assignedTo}
              onChange={changeFilter("assignedTo")}
              placeholder={t("tickets.anyone")}
              options={assigneeOptions}
            />
          </div>
          <Button onClick={() => setShowModal(true)}>
            <Plus size={16} aria-hidden="true" />
            {t("tickets.new")}
          </Button>
        </div>

        <StatusTabs
          value={filters.status}
          counts={counts}
          onChange={(status) => setParams({ status })}
        />

        <Table
          caption={t("tickets.title")}
          columns={columns}
          footer={
            <Pagination
              page={page}
              pages={pages}
              total={total}
              limit={LIMIT}
              onChange={(next) => setParams({ page: String(next) })}
            />
          }
        >
          {loading ? (
            <TableMessage colSpan={columns.length}>
              <Spinner />
            </TableMessage>
          ) : tickets.length === 0 ? (
            <TableMessage colSpan={columns.length}>
              <EmptyState title={t("tickets.empty")} />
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
                  <CategoryTag category={ticket.category} />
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
                    <span className="text-[13px] text-muted">
                      {t("common.unassigned")}
                    </span>
                  )}
                </td>
                <td className="whitespace-nowrap px-5 py-3.5 text-[13px] text-muted">
                  {formatDateTime(ticket.createdAt, locale)}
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
