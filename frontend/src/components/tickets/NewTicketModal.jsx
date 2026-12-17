import { useEffect, useState } from "react";
import api from "../../services/api";
import { useToast } from "../../hooks/useToast";
import { useCategories } from "../../hooks/useCategories";
import { TICKET_PRIORITY, toOptions } from "../../constants/tickets";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Textarea from "../ui/Textarea";
import Select from "../ui/Select";
import Button from "../ui/Button";
import FormError from "../ui/FormError";
import CategoryPicker from "./CategoryPicker";

const toOption = (item) => ({ value: item._id, label: item.name });

export default function NewTicketModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    customer: "",
    asset: "",
    priority: "medium",
    category: "",
  });
  const [priorityChosen, setPriorityChosen] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [assets, setAssets] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const categories = useCategories();
  const showToast = useToast();

  useEffect(() => {
    api
      .get("/customers")
      .then(({ data }) => setCustomers(data))
      .catch(() => setError("Could not load customers"));
  }, []);

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const changeCustomer = (event) => {
    const customer = event.target.value;
    setForm((current) => ({ ...current, customer, asset: "" }));
    setAssets([]);
    if (!customer) return;
    api
      .get("/assets", { params: { customer } })
      .then(({ data }) => setAssets(data))
      .catch(() => {});
  };

  const changePriority = (event) => {
    setPriorityChosen(true);
    update("priority")(event);
  };

  const changeCategory = (category) =>
    setForm((current) => ({
      ...current,
      category: category?._id ?? "",
      priority: priorityChosen
        ? current.priority
        : (category?.defaultPriority ?? "medium"),
    }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const { data } = await api.post("/tickets", form);
      showToast(`Ticket #${data.number} created`);
      onCreated(data);
    } catch {
      setError("Error creating ticket");
    } finally {
      setSaving(false);
    }
  };

  const suggested = Boolean(form.category) && !priorityChosen;

  return (
    <Modal title="New Ticket" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
        <FormError>{error}</FormError>
        <Input
          label="Title"
          required
          maxLength={200}
          value={form.title}
          onChange={update("title")}
          placeholder="Brief description of the issue"
        />
        <Textarea
          label="Description"
          required
          maxLength={5000}
          value={form.description}
          onChange={update("description")}
          placeholder="Detailed description of the issue..."
          hint="Do not include passwords or sensitive personal data."
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Customer"
            required
            value={form.customer}
            onChange={changeCustomer}
            placeholder="Select customer"
            options={customers.map(toOption)}
          />
          <Select
            label="Asset"
            value={form.asset}
            onChange={update("asset")}
            placeholder={assets.length ? "No asset" : "—"}
            disabled={assets.length === 0}
            options={assets.map(toOption)}
          />
        </div>
        <CategoryPicker
          categories={categories}
          value={form.category}
          onChange={changeCategory}
        />
        <Select
          label="Priority"
          value={form.priority}
          onChange={changePriority}
          options={toOptions(TICKET_PRIORITY)}
          hint={suggested ? "Suggested by the category." : undefined}
        />
        <div className="mt-1 flex justify-end gap-2.5">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Creating..." : "Create Ticket"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
