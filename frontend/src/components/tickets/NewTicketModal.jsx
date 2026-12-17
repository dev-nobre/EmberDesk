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
import { useTranslation } from "../../hooks/useTranslation";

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
  const [customersFailed, setCustomersFailed] = useState(false);
  const categories = useCategories();
  const showToast = useToast();
  const { t } = useTranslation();

  useEffect(() => {
    api
      .get("/customers")
      .then(({ data }) => setCustomers(data))
      .catch(() => setCustomersFailed(true));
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
      showToast(t("tickets.form.created", { number: data.number }));
      onCreated(data);
    } catch {
      setError(t("tickets.form.error"));
    } finally {
      setSaving(false);
    }
  };

  const suggested = Boolean(form.category) && !priorityChosen;

  return (
    <Modal title={t("tickets.new")} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-6">
        <FormError>
          {error || (customersFailed ? t("tickets.form.customersError") : "")}
        </FormError>
        <Input
          label={t("tickets.form.title")}
          required
          maxLength={200}
          value={form.title}
          onChange={update("title")}
          placeholder={t("tickets.form.titlePlaceholder")}
        />
        <Textarea
          label={t("tickets.form.description")}
          required
          maxLength={5000}
          value={form.description}
          onChange={update("description")}
          placeholder={t("tickets.form.descriptionPlaceholder")}
          hint={t("common.sensitiveHint")}
        />
        <div className="grid grid-cols-2 gap-3">
          <Select
            label={t("tickets.form.customer")}
            required
            value={form.customer}
            onChange={changeCustomer}
            placeholder={t("tickets.form.selectCustomer")}
            options={customers.map(toOption)}
          />
          <Select
            label={t("tickets.form.asset")}
            value={form.asset}
            onChange={update("asset")}
            placeholder={assets.length ? t("tickets.form.noAsset") : "—"}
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
          label={t("tickets.form.priority")}
          value={form.priority}
          onChange={changePriority}
          options={toOptions(TICKET_PRIORITY, t, "ticketPriority")}
          hint={suggested ? t("tickets.form.suggested") : undefined}
        />
        <div className="mt-1 flex justify-end gap-2.5">
          <Button variant="secondary" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? t("tickets.form.submitting") : t("tickets.form.submit")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
