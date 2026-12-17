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
        showToast("Asset updated");
        onSaved();
      } else {
        const { data } = await api.post("/assets", form);
        showToast("Asset created");
        setToken(data.clientToken);
      }
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Could not save asset");
    } finally {
      setSaving(false);
    }
  };

  const regenerate = async () => {
    try {
      const { data } = await api.post(`/assets/${asset._id}/token`);
      setToken(data.clientToken);
    } catch {
      setError("Could not generate a new token");
    }
  };

  if (token) {
    return (
      <Modal title="Client Token" onClose={onSaved}>
        <ClientTokenNotice token={token} onDone={onSaved} />
      </Modal>
    );
  }

  return (
    <Modal title={editing ? "Edit Asset" : "New Asset"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
        <FormError>{error}</FormError>
        <Input
          label="Asset Name"
          required
          maxLength={120}
          value={form.name}
          onChange={update("name")}
          placeholder="Reception workstation"
        />
        <Select
          label="Customer"
          required
          disabled={editing}
          value={form.customer}
          onChange={changeCustomer}
          placeholder="Select customer"
          options={customers.map((customer) => ({
            value: customer._id,
            label: customer.name,
          }))}
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Type"
            value={form.type}
            onChange={update("type")}
            options={toOptions(ASSET_TYPE)}
          />
          <Select
            label="Status"
            value={form.status}
            onChange={update("status")}
            options={toOptions(ASSET_STATUS)}
          />
          <Input
            label="Serial Number"
            maxLength={100}
            value={form.serialNumber}
            onChange={update("serialNumber")}
          />
          <Input
            label="MAC Address"
            maxLength={17}
            value={form.macAddress}
            onChange={update("macAddress")}
            placeholder="00:1A:2B:3C:4D:5E"
          />
          <Input
            label="Machine User"
            maxLength={100}
            value={form.assignedTo}
            onChange={update("assignedTo")}
            hint="Who uses the machine at the customer."
          />
          <Select
            label="Responsible"
            value={form.responsible}
            onChange={update("responsible")}
            placeholder="Nobody"
            options={responsibleOptions}
            hint="Team member who looks after it."
          />
        </div>
        <div className="mt-1 flex items-center justify-between gap-2.5">
          {editing ? (
            <Button variant="ghost" size="sm" onClick={regenerate}>
              New client token
            </Button>
          ) : (
            <span />
          )}
          <div className="flex gap-2.5">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : editing ? "Save" : "Create Asset"}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
