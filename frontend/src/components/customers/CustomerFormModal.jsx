import { useState } from "react";
import api from "../../services/api";
import { useToast } from "../../hooks/useToast";
import Modal from "../ui/Modal";
import Input from "../ui/Input";
import Button from "../ui/Button";
import FormError from "../ui/FormError";
import { useTranslation } from "../../hooks/useTranslation";

export default function CustomerFormModal({ customer, onClose, onSaved }) {
  const editing = Boolean(customer);
  const [form, setForm] = useState({
    name: customer?.name ?? "",
    email: customer?.email ?? "",
    phone: customer?.phone ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const showToast = useToast();
  const { t } = useTranslation();

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const { data } = editing
        ? await api.patch(`/customers/${customer._id}`, form)
        : await api.post("/customers", form);
      showToast(
        editing ? t("customers.form.updated") : t("customers.form.created"),
      );
      onSaved(data);
    } catch {
      setError(
        editing
          ? t("customers.form.updateError")
          : t("customers.form.createError"),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title={editing ? t("customers.edit") : t("customers.new")}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
        <FormError>{error}</FormError>
        <Input
          label={t("customers.form.name")}
          required
          maxLength={120}
          value={form.name}
          onChange={update("name")}
          placeholder="Acme Corporation"
        />
        <Input
          label={t("customers.form.email")}
          type="email"
          maxLength={254}
          value={form.email}
          onChange={update("email")}
          placeholder="it@company.com"
          hint={t("common.contactHint")}
        />
        <Input
          label={t("customers.form.phone")}
          type="tel"
          maxLength={30}
          value={form.phone}
          onChange={update("phone")}
          placeholder="+55 11 99999-9999"
          hint={t("common.contactHint")}
        />
        <div className="mt-1 flex justify-end gap-2.5">
          <Button variant="secondary" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" disabled={saving}>
            {saving
              ? t("common.saving")
              : editing
                ? t("common.save")
                : t("customers.form.submit")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
