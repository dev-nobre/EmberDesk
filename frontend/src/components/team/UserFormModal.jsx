import { useState } from "react";
import api from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import { MANAGEABLE_ROLES, ROLE_LABELS } from "../../constants/roles";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import FormError from "../ui/FormError";

const initialForm = (user) => ({
  name: user?.name ?? "",
  email: user?.email ?? "",
  password: "",
  role: user?.role ?? "agent",
  active: user?.active ?? true,
  customers: user?.customers ?? [],
});

export default function UserFormModal({ user, customers, onClose, onSaved }) {
  const editing = Boolean(user);
  const [form, setForm] = useState(() => initialForm(user));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { user: actor } = useAuth();
  const showToast = useToast();

  const roleOptions = MANAGEABLE_ROLES[actor.role].map((role) => ({
    value: role,
    label: ROLE_LABELS[role],
  }));

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const toggleCustomer = (id) =>
    setForm((current) => ({
      ...current,
      customers: current.customers.includes(id)
        ? current.customers.filter((customerId) => customerId !== id)
        : [...current.customers, id],
    }));

  const payload = () => {
    if (!editing) {
      const { name, email, password, role } = form;
      return { name, email, password, role };
    }
    const { name, role, active } = form;
    return role === "agent"
      ? { name, role, active, customers: form.customers }
      : { name, role, active };
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editing) await api.patch(`/users/${user._id}`, payload());
      else await api.post("/users", payload());
      showToast(editing ? "Member updated" : "Member added");
      onSaved();
    } catch (requestError) {
      setError(requestError.response?.data?.message ?? "Could not save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={editing ? "Edit Member" : "New Member"} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
        <FormError>{error}</FormError>
        <Input
          label="Name"
          required
          maxLength={100}
          value={form.name}
          onChange={update("name")}
        />
        {!editing && (
          <>
            <Input
              label="Email"
              type="email"
              required
              maxLength={254}
              value={form.email}
              onChange={update("email")}
            />
            <Input
              label="Temporary password"
              type="password"
              required
              minLength={10}
              maxLength={128}
              autoComplete="new-password"
              value={form.password}
              onChange={update("password")}
              hint="At least 10 characters. Share it privately; the member should change it after signing in."
            />
          </>
        )}
        <Select
          label="Role"
          value={form.role}
          onChange={update("role")}
          options={roleOptions}
        />

        {editing && (
          <label className="flex items-center gap-2 text-sm text-fg">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  active: event.target.checked,
                }))
              }
              className="size-4 accent-brand"
            />
            Active (inactive members cannot sign in)
          </label>
        )}

        {editing && form.role === "agent" && (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-[13px] font-medium text-muted">
              Customers this agent handles
            </legend>
            {customers.length === 0 ? (
              <p className="text-[13px] text-muted">No customers yet.</p>
            ) : (
              <div className="grid max-h-48 grid-cols-2 gap-2 overflow-y-auto">
                {customers.map((customer) => (
                  <label
                    key={customer._id}
                    className="flex items-center gap-2 text-[13px] text-fg"
                  >
                    <input
                      type="checkbox"
                      checked={form.customers.includes(customer._id)}
                      onChange={() => toggleCustomer(customer._id)}
                      className="size-4 accent-brand"
                    />
                    {customer.name}
                  </label>
                ))}
              </div>
            )}
          </fieldset>
        )}

        <div className="mt-1 flex justify-end gap-2.5">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : editing ? "Save" : "Add Member"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
