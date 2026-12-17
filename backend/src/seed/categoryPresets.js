export const categoryPresets = [
  {
    name: "Impressora",
    color: "#8b5cf6",
    defaultPriority: "medium",
    children: [
      { name: "Não imprime", defaultPriority: "medium" },
      { name: "Papel atolado", defaultPriority: "low" },
      { name: "Toner ou tinta", defaultPriority: "low" },
    ],
  },
  {
    name: "Internet",
    color: "#06b6d4",
    defaultPriority: "high",
    children: [
      { name: "Sem conexão", defaultPriority: "critical" },
      { name: "Lentidão", defaultPriority: "medium" },
      { name: "Wi-Fi", defaultPriority: "medium" },
    ],
  },
  {
    name: "PC / Hardware",
    color: "#3b82f6",
    defaultPriority: "medium",
    children: [
      { name: "Não liga", defaultPriority: "critical" },
      { name: "Lentidão", defaultPriority: "medium" },
      { name: "Tela com defeito", defaultPriority: "high" },
      { name: "Periféricos", defaultPriority: "low" },
    ],
  },
  {
    name: "Acesso e Senhas",
    color: "#f59e0b",
    defaultPriority: "high",
    children: [
      { name: "Senha bloqueada", defaultPriority: "high" },
      { name: "Novo acesso", defaultPriority: "medium" },
    ],
  },
  {
    name: "E-mail",
    color: "#10b981",
    defaultPriority: "medium",
    children: [
      { name: "Não envia ou não recebe", defaultPriority: "high" },
      { name: "Configuração", defaultPriority: "low" },
    ],
  },
  {
    name: "Vírus / Segurança",
    color: "#ef4444",
    defaultPriority: "critical",
    children: [
      { name: "Suspeita de vírus", defaultPriority: "critical" },
      { name: "E-mail suspeito", defaultPriority: "high" },
    ],
  },
  {
    name: "Outros",
    color: "#94a3b8",
    defaultPriority: "low",
    children: [],
  },
];
