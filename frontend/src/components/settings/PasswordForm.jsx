import { useState } from "react";
import api from "../../services/api";
import { useToast } from "../../hooks/useToast";
import Input from "../ui/Input";
import Button from "../ui/Button";
import FormError from "../ui/FormError";
import { useTranslation } from "../../hooks/useTranslation";

const empty = { currentPassword: "", newPassword: "", confirmation: "" };

export default function PasswordForm() {
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const showToast = useToast();
  const { t } = useTranslation();

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (form.newPassword !== form.confirmation) {
      setError(t("settings.password.mismatch"));
      return;
    }

    setSaving(true);
    try {
      await api.patch("/auth/password", {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setForm(empty);
      showToast(t("settings.password.changed"));
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ?? t("settings.password.error"),
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      aria-labelledby="password-title"
      className="flex flex-col gap-4 rounded-xl border border-line bg-surface p-6"
    >
      <div>
        <h2 id="password-title" className="text-[15px] font-semibold text-fg">
          {t("settings.password.title")}
        </h2>
        <p className="mt-1 text-[13px] text-muted">
          {t("settings.password.text")}
        </p>
      </div>
      <FormError>{error}</FormError>
      <Input
        label={t("settings.password.current")}
        type="password"
        required
        autoComplete="current-password"
        value={form.currentPassword}
        onChange={update("currentPassword")}
      />
      <Input
        label={t("settings.password.new")}
        type="password"
        required
        minLength={10}
        maxLength={128}
        autoComplete="new-password"
        value={form.newPassword}
        onChange={update("newPassword")}
        hint={t("settings.password.newHint")}
      />
      <Input
        label={t("settings.password.confirm")}
        type="password"
        required
        minLength={10}
        maxLength={128}
        autoComplete="new-password"
        value={form.confirmation}
        onChange={update("confirmation")}
      />
      <div className="flex justify-end">
        <Button type="submit" disabled={saving}>
          {saving ? t("common.saving") : t("settings.password.submit")}
        </Button>
      </div>
    </form>
  );
}
