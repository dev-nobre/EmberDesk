import { useEffect, useState } from "react";
import api from "../../services/api";
import { useToast } from "../../hooks/useToast";
import { ASSET_STATUS, ASSET_TYPE } from "../../constants/assets";
import { isAdminRole } from "../../constants/roles";
import { toOptions } from "../../constants/tickets";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import FormError from "../ui/FormError";
import ClientTokenNotice from "./ClientTokenNotice";
import { useTranslation } from "../../hooks/useTranslation";

const initialForm = (asset) => ({
  name: asset?.name ?? "",
  customer: asset?.customer?._id ?? "",
  type: asset?.type ?? "computer",
  status: asset?.status ?? "operational",
  serialNumber: asset?.serialNumber ?? "",
  assignedTo: asset?.assignedTo ?? "",
  responsible: asset?.responsible?._id ?? "",
  macAddress: asset?.macAddress ?? "",
});

function useTeam() {
  const [team, setTeam] = useState([]);
  useEffect(() => {
    api
      .get("/users")
      .then(({ data }) => setTeam(data.filter((member) => member.active)))
      .catch(() => {});
  }, []);
  return team;
}

export default function AssetFormModal({ asset, customers, onClose, onSaved }) {
  const editing = Boolean(asset);
  const [form, setForm] = useState(() => initialForm(asset));
  const [token, setToken] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const team = useTeam();
  const showToast = useToast();
  const { t } = useTranslation();

  const responsibleOptions = team
    .filter(
      (member) =>
        isAdminRole(member.role) || member.customers.includes(form.customer),
    )
    .map((member) => ({ value: member._id, label: member.name }));

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const changeCustomer = (event) =>
    setForm((current) => ({
      ...current,
      customer: event.target.value,
      responsible: "",
    }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editing) {
        const changes = { ...form };
        delete changes.customer;
        await api.patch(`/assets/${asset._id}`, changes);
        showToast(t("assets.updated"));
        onSaved();
      } else {
        const { data } = await api.post("/assets", form);
        showToast(t("assets.created"));
        setToken(data.clientToken);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? t("assets.saveError"));
    } finally {
      setSaving(false);
    }
  };

  const regenerate = async () => {
    try {
      const { data } = await api.post(`/assets/${asset._id}/token`);
      setToken(data.clientToken);
    } catch {
      setError(t("assets.tokenError"));
    }
  };

  if (token) {
    return (
      <Modal title={t("assets.token.title")} onClose={onSaved}>
        <ClientTokenNotice token={token} onDone={onSaved} />
      </Modal>
    );
  }

  return (
    <Modal
      title={editing ? t("assets.edit") : t("assets.new")}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
        <FormError>{error}</FormError>
        <Input
          label={t("assets.fields.name")}
          required
          maxLength={120}
          value={form.name}
          onChange={update("name")}
          placeholder={t("assets.fields.namePlaceholder")}
        />
        <Select
          label={t("assets.fields.customer")}
          required
          disabled={editing}
          value={form.customer}
          onChange={changeCustomer}
          placeholder={t("assets.fields.selectCustomer")}
          options={customers.map((customer) => ({
            value: customer._id,
            label: customer.name,
          }))}
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label={t("assets.fields.type")}
            value={form.type}
            onChange={update("type")}
            options={toOptions(ASSET_TYPE, t, "assetType")}
          />
          <Select
            label={t("assets.fields.status")}
            value={form.status}
            onChange={update("status")}
            options={toOptions(ASSET_STATUS, t, "assetStatus")}
          />
          <Input
            label={t("assets.fields.serial")}
            maxLength={100}
            value={form.serialNumber}
            onChange={update("serialNumber")}
          />
          <Input
            label={t("assets.fields.mac")}
            maxLength={17}
            value={form.macAddress}
            onChange={update("macAddress")}
            placeholder="00:1A:2B:3C:4D:5E"
          />
          <Input
            label={t("assets.fields.machineUser")}
            maxLength={100}
            value={form.assignedTo}
            onChange={update("assignedTo")}
            hint={t("assets.fields.machineUserHint")}
          />
          <Select
            label={t("assets.fields.responsible")}
            value={form.responsible}
            onChange={update("responsible")}
            placeholder={t("common.nobody")}
            options={responsibleOptions}
            hint={t("assets.fields.responsibleHint")}
          />
        </div>
        <div className="mt-1 flex items-center justify-between gap-2.5">
          {editing ? (
            <Button variant="ghost" size="sm" onClick={regenerate}>
              {t("assets.newToken")}
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2.5">
            <Button variant="secondary" onClick={onClose}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={saving}>
              {saving
                ? t("common.saving")
                : editing
                  ? t("common.save")
                  : t("assets.submit")}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
