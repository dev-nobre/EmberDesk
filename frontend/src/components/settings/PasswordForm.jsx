import { useState } from "react";
import api from "../../services/api";
import { useToast } from "../../hooks/useToast";
import Input from "../ui/Input";
import Button from "../ui/Button";
import FormError from "../ui/FormError";

const empty = { currentPassword: "", newPassword: "", confirmation: "" };

export default function PasswordForm() {
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const showToast = useToast();

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (form.newPassword !== form.confirmation) {
      setError("The new passwords do not match.");
      return;
    }

    setSaving(true);
    try {
      await api.patch("/auth/password", {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setForm(empty);
      showToast("Password changed. Other sessions were signed out.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ?? "Could not change the password",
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
          Password
        </h2>
        <p className="mt-1 text-[13px] text-muted">
          Changing it signs out every other session of your account.
        </p>
      </div>
      <FormError>{error}</FormError>
      <Input
        label="Current password"
        type="password"
        required
        autoComplete="current-password"
        value={form.currentPassword}
        onChange={update("currentPassword")}
      />
      <Input
        label="New password"
        type="password"
        required
        minLength={10}
        maxLength={128}
        autoComplete="new-password"
        value={form.newPassword}
        onChange={update("newPassword")}
        hint="At least 10 characters. A long passphrase is easier to remember."
      />
      <Input
        label="Confirm new password"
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
          {saving ? "Saving..." : "Change password"}
        </Button>
      </div>
    </form>
  );
}
