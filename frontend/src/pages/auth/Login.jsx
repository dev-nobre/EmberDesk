import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, Zap, Users, BarChart2 } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import Button from "../../components/ui/Button";
import FormError from "../../components/ui/FormError";
import { labelClass } from "../../components/ui/fieldStyles";
import LanguageSelect from "../../components/LanguageSelect";
import { useTranslation } from "../../hooks/useTranslation";

const features = [
  {
    icon: Zap,
    title: "login.featureFastTitle",
    desc: "login.featureFastText",
  },
  {
    icon: Users,
    title: "login.featureTeamTitle",
    desc: "login.featureTeamText",
  },
  {
    icon: BarChart2,
    title: "login.featureImproveTitle",
    desc: "login.featureImproveText",
  },
];

const inputClass =
  "w-full rounded-lg border border-line bg-canvas py-[11px] pr-3 pl-9 text-sm text-fg outline-none placeholder:text-muted/70 focus:border-brand";

const diamond =
  "pointer-events-none absolute z-0 rotate-45 bg-linear-135 from-[#c2410c] to-brand";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { user, login } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  if (user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password, remember);
      navigate("/dashboard");
    } catch {
      setError(t("login.invalid"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen overflow-hidden bg-canvas">
      <div
        aria-hidden="true"
        className={`${diamond} -bottom-[30px] left-80 size-[130px] rounded-[10px] opacity-25`}
      />
      <div
        aria-hidden="true"
        className={`${diamond} bottom-20 left-[420px] size-20 rounded-md opacity-15`}
      />
      <div
        aria-hidden="true"
        className={`${diamond} top-1/2 left-[46%] size-[60px] -translate-y-1/2 rounded-[5px] opacity-[0.12]`}
      />

      <section className="relative z-10 flex flex-1 flex-col justify-center px-16 py-[60px]">
        <p className="mb-14 text-[22px] font-bold">
          <span className="text-brand">Ember</span>
          <span className="text-fg">Desk</span>
        </p>

        <div className="mb-10">
          <h1 className="mb-4 text-[44px] leading-[1.1] font-extrabold tracking-[-0.5px] text-fg">
            {t("login.headlineTop")}
            <br />
            {t("login.headlineBottom")}
          </h1>
          <p className="max-w-[380px] text-[15px] leading-relaxed text-muted">
            {t("login.pitch")}
          </p>
          <div className="mt-5 h-0.5 w-9 rounded-sm bg-brand" />
        </div>

        <ul className="flex flex-col gap-[22px]">
          {features.map(({ icon: Icon, title, desc }) => (
            <li key={title} className="flex items-start gap-3.5">
              <span className="flex size-[34px] shrink-0 items-center justify-center rounded-lg border border-brand/20 bg-brand/10">
                <Icon
                  size={15}
                  className="text-brand"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </span>
              <div>
                <p className="mb-0.5 text-sm font-semibold text-fg">
                  {t(title)}
                </p>
                <p className="text-[13px] leading-normal text-muted">
                  {t(desc)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="relative z-10 flex w-[520px] shrink-0 items-center justify-center p-10">
        <div className="w-full max-w-[420px] overflow-hidden rounded-2xl border border-line bg-surface">
          <div className="h-[3px] w-full bg-brand" />

          <div className="px-9 pt-9 pb-10">
            <div className="mb-7 text-center">
              <h2 className="mb-1.5 text-[26px] font-bold">
                <span className="text-brand">Ember</span>
                <span className="text-fg">Desk</span>
              </h2>
              <p className="text-sm text-muted">{t("login.subtitle")}</p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <FormError>{error}</FormError>

              <div>
                <label htmlFor="login-email" className={labelClass}>
                  {t("login.email")}
                </label>
                <div className="relative">
                  <Mail
                    size={14}
                    aria-hidden="true"
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-muted"
                  />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@company.com"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className={labelClass}>
                  {t("login.password")}
                </label>
                <div className="relative">
                  <Lock
                    size={14}
                    aria-hidden="true"
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-muted"
                  />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder={t("login.passwordPlaceholder")}
                    className={`${inputClass} pr-10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={
                      showPassword
                        ? t("login.hidePassword")
                        : t("login.showPassword")
                    }
                    aria-pressed={showPassword}
                    className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-1 text-muted hover:text-fg"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-[13px] text-muted">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                  className="accent-brand"
                />
                {t("login.remember")}
              </label>

              <Button
                type="submit"
                disabled={loading}
                className="mt-0.5 w-full py-3 text-[15px]"
              >
                {loading ? t("login.submitting") : t("login.submit")}
              </Button>
            </form>

            <p className="mt-6 text-center text-[13px] text-muted">
              {t("login.noAccount")}
            </p>
            <div className="mt-4 flex justify-center">
              <LanguageSelect />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
