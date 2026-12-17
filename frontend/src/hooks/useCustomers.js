import { useEffect, useState } from "react";
import api from "../services/api";

export function useCustomers() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/customers")
      .then(({ data }) => {
        if (!cancelled) setCustomers(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return customers;
}
