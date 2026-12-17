import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import Topbar from "../../components/layout/Topbar";
import Button from "../../components/ui/Button";
import Select from "../../components/ui/Select";
import Spinner from "../../components/ui/Spinner";
import EmptyState from "../../components/ui/EmptyState";
import AssetCard from "../../components/assets/AssetCard";
import AssetFormModal from "../../components/assets/AssetFormModal";
import { useAuth } from "../../hooks/useAuth";
import { useCustomers } from "../../hooks/useCustomers";
import { ASSET_STATUS, ASSET_TYPE } from "../../constants/assets";
import { isAdminRole } from "../../constants/roles";
import { toOptions } from "../../constants/tickets";
import { matchesQuery } from "../../utils/search";
import api from "../../services/api";
import { useTranslation } from "../../hooks/useTranslation";

export default function Assets() {
  const { user } = useAuth();
  const customers = useCustomers();
  const { t } = useTranslation();
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState({ key: null, assets: [] });
  const [filters, setFilters] = useState({
    q: "",
    type: "",
    status: "",
    customer: "",
  });
  const [modal, setModal] = useState(null);
  const admin = isAdminRole(user.role);
  const loading = result.key !== reloadCount;

  useEffect(() => {
    let cancelled = false;
    api
      .get("/assets")
      .then(({ data }) => {
        if (!cancelled) setResult({ key: reloadCount, assets: data });
      })
      .catch(() => {
        if (!cancelled)
          setResult((current) => ({ ...current, key: reloadCount }));
      });
    return () => {
      cancelled = true;
    };
  }, [reloadCount]);

  const update = (field) => (event) =>
    setFilters((current) => ({ ...current, [field]: event.target.value }));

  const visible = result.assets.filter(
    (asset) =>
      (!filters.type || asset.type === filters.type) &&
      (!filters.status || asset.status === filters.status) &&
      (!filters.customer || asset.customer?._id === filters.customer) &&
      matchesQuery(filters.q, [
        asset.name,
        asset.serialNumber,
        asset.assignedTo,
        asset.customer?.name,
        asset.responsible?.name,
      ]),
  );

  const closeAndReload = () => {
    setModal(null);
    setReloadCount((count) => count + 1);
  };

  return (
    <div className="flex h-screen flex-col">
      <Topbar title={t("assets.title")} subtitle={t("assets.subtitle")} />

      <main className="flex flex-1 flex-col gap-5 overflow-y-auto p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2.5">
            <div className="relative">
              <Search
                size={15}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                aria-label={t("assets.search")}
                value={filters.q}
                onChange={update("q")}
                placeholder={t("assets.searchPlaceholder")}
                className="w-72 rounded-lg border border-line bg-surface py-2 pr-3 pl-9 text-[13px] text-fg outline-none placeholder:text-muted focus:border-brand"
              />
            </div>
            <Select
              aria-label={t("assets.filterType")}
              value={filters.type}
              onChange={update("type")}
              placeholder={t("assets.allTypes")}
              options={toOptions(ASSET_TYPE, t, "assetType")}
            />
            <Select
              aria-label={t("assets.filterStatus")}
              value={filters.status}
              onChange={update("status")}
              placeholder={t("assets.allStatuses")}
              options={toOptions(ASSET_STATUS, t, "assetStatus")}
            />
            <Select
              aria-label={t("assets.filterCustomer")}
              value={filters.customer}
              onChange={update("customer")}
              placeholder={t("assets.allCustomers")}
              options={customers.map((customer) => ({
                value: customer._id,
                label: customer.name,
              }))}
            />
          </div>
          {admin && (
            <Button onClick={() => setModal({ asset: null })}>
              <Plus size={16} aria-hidden="true" />
              {t("assets.new")}
            </Button>
          )}
        </div>

        {loading ? (
          <Spinner />
        ) : visible.length === 0 ? (
          <EmptyState title={t("assets.empty")} />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((asset) => (
              <AssetCard
                key={asset._id}
                asset={asset}
                onEdit={
                  admin ? (selected) => setModal({ asset: selected }) : null
                }
              />
            ))}
          </div>
        )}
      </main>

      {modal && (
        <AssetFormModal
          asset={modal.asset}
          customers={customers}
          onClose={() => setModal(null)}
          onSaved={closeAndReload}
        />
      )}
    </div>
  );
}
