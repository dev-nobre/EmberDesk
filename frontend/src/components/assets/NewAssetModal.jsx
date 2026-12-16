import { useState } from "react";
import api from "../../services/api";
import { useToast } from "../../hooks/useToast";
import { ASSET_STATUS, ASSET_TYPE } from "../../constants/assets";
import { toOptions } from "../../constants/tickets";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import FormError from "../ui/FormError";

export default function NewAssetModal({ customers, onClose, onCreated }) {
  const [form, setForm] = useState({
    name: "",
    customer: "",
    type: "computer",
    status: "operational",
    serialNumber: "",
    assignedTo: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const showToast = useToast();

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post("/assets", form);
      showToast("Asset created");
      onCreated();
    } catch {
      setError("Error creating asset");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title="New Asset" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
        <FormError>{error}</FormError>
        <Input
          label="Asset Name"
          required
          maxLength={120}
          value={form.name}
          onChange={update("name")}
          placeholder="Dell OptiPlex 7090"
        />
        <Select
          label="Customer"
          required
          value={form.customer}
          onChange={update("customer")}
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
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Serial Number"
            maxLength={100}
            value={form.serialNumber}
            onChange={update("serialNumber")}
            placeholder="8X1M2N33"
          />
          <Input
            label="Machine User"
            maxLength={100}
            value={form.assignedTo}
            onChange={update("assignedTo")}
            placeholder="Name of who uses it"
          />
        </div>
        <div className="mt-1 flex justify-end gap-2.5">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Creating..." : "Create Asset"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
