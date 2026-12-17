import { useState } from "react";
import { Star } from "lucide-react";
import Button from "../ui/Button";
import Input from "../ui/Input";
import { useTranslation } from "../../hooks/useTranslation";

const scores = [1, 2, 3, 4, 5];

function Stars({ value }) {
  return (
    <span className="flex gap-1" aria-hidden="true">
      {scores.map((score) => (
        <Star
          key={score}
          size={18}
          className={score <= value ? "fill-brand text-brand" : "text-muted"}
        />
      ))}
    </span>
  );
}

export default function TicketRating({ rating, onRate }) {
  const [score, setScore] = useState(0);
  const { t } = useTranslation();
  const [comment, setComment] = useState("");

  if (rating?.score) {
    return (
      <section className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-5">
        <h2 className="text-sm font-semibold text-fg">
          {t("tickets.rating.title")}
        </h2>
        <p className="flex items-center gap-2 text-sm text-fg">
          <Stars value={rating.score} />
          <span>{t("tickets.rating.score", { score: rating.score })}</span>
        </p>
        {rating.comment && (
          <p className="text-[13px] text-muted">{rating.comment}</p>
        )}
      </section>
    );
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    onRate({ score, comment });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-5"
    >
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold text-fg">
          {t("tickets.rating.rate")}
        </legend>
        <div className="flex gap-1">
          {scores.map((value) => (
            <label key={value} className="cursor-pointer">
              <input
                type="radio"
                name="score"
                value={value}
                checked={score === value}
                onChange={() => setScore(value)}
                className="peer sr-only"
              />
              <span className="sr-only">
                {t("tickets.rating.score", { score: value })}
              </span>
              <Star
                size={22}
                aria-hidden="true"
                className={`rounded peer-focus-visible:outline-2 peer-focus-visible:outline-brand ${
                  value <= score ? "fill-brand text-brand" : "text-muted"
                }`}
              />
            </label>
          ))}
        </div>
      </fieldset>
      <Input
        label={t("tickets.rating.comment")}
        maxLength={1000}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
      />
      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={score === 0}>
          {t("tickets.rating.submit")}
        </Button>
      </div>
    </form>
  );
}
