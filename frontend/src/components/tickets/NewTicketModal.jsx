import { useEffect, useState } from "react";
import api from "../../services/api";
import { useToast } from "../../hooks/useToast";
import { TICKET_PRIORITY, toOptions } from "../../constants/tickets";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Textarea from "../ui/Textarea";
import Select from "../ui/Select";
import Button from "../ui/Button";
import FormError from "../ui/FormError";

export default function NewTicketModal({ onClose, onCreated }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    customer: "",
    priority: "medium",
    category: "",
  });
  const [customers, setCustomers] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const showToast = useToast();

  useEffect(() => {
    api
      .get("/customers")
      .then(({ data }) => setCustomers(data))
      .catch(() => setError("Could not load customers"));
  }, []);

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post("/tickets", form);
      showToast("Ticket created");
      onCreated();
    } catch {
      setError("Error creating ticket");
    } finally {
      setSaving(false);
    }
  };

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
            onChange={update("customer")}
            placeholder="Select customer"
            options={customers.map((customer) => ({
              value: customer._id,
              label: customer.name,
            }))}
          />
          <Select
            label="Priority"
            value={form.priority}
            onChange={update("priority")}
            options={toOptions(TICKET_PRIORITY)}
          />
        </div>
        <Input
          label="Category"
          maxLength={100}
          value={form.category}
          onChange={update("category")}
          placeholder="e.g. Hardware, Network, Software..."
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
