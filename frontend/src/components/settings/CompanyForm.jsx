import { useState } from "react";
import api from "../../services/api";
import { useAuth } from "../../hooks/useAuth";
import { useToast } from "../../hooks/useToast";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Button from "../ui/Button";
import FormError from "../ui/FormError";
import { useTranslation } from "../../hooks/useTranslation";

const timeZones = Intl.supportedValuesOf("timeZone").map((zone) => ({
  value: zone,
  label: zone.replaceAll("_", " "),
}));

export default function CompanyForm() {
  const { user, updateCompany } = useAuth();
  const [form, setForm] = useState({
    name: user.company.name,
    timezone: user.company.timezone ?? "America/Sao_Paulo",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const showToast = useToast();
  const { t } = useTranslation();
  const editable = user.role === "super_admin";

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const { data } = await api.patch("/company", form);
      updateCompany(data);
      showToast(t("settings.company.saved"));
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ?? t("settings.company.error"),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby="company-title"
      className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-6"
    >
      <div>
        <h2 id="company-title" className="text-[15px] font-semibold text-fg">
          {t("settings.company.title")}
        </h2>
        <p className="mt-1 text-[13px] text-muted">
          {editable
            ? t("settings.company.editable")
            : t("settings.company.readOnly")}
        </p>
      </div>
      <FormError>{error}</FormError>
      <Input
        label={t("settings.company.name")}
        required
        maxLength={120}
        disabled={!editable}
        value={form.name}
        onChange={update("name")}
      />
      <Select
        label={t("settings.company.timezone")}
        disabled={!editable}
        value={form.timezone}
        onChange={update("timezone")}
        options={timeZones}
      />
      {editable && (
        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? t("common.saving") : t("settings.company.submit")}
          </Button>
        </div>
      )}
    </form>
  );
}
