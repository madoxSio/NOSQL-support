db.customers.insertMany([
  { _id: "customer-1", name: "Alice Martin", email: "alice@example.com" },
  { _id: "customer-2", name: "Nassim Bernard", email: "nassim@example.com" },
]);

db.products.insertMany([
  {
    _id: "product-1",
    name: "Laptop Pro 14",
    description: "Ordinateur portable performant",
    price: 1499,
    categories: [{ id: "computers", name: "Ordinateurs" }],
    stock: { quantity: 12 },
  },
  {
    _id: "product-2",
    name: "Clavier mécanique",
    description: "Clavier RGB switch brown",
    price: 129,
    categories: [{ id: "accessories", name: "Accessoires" }],
    stock: { quantity: 50 },
  },
  {
    _id: "product-3",
    name: "Souris verticale",
    description: "Souris ergonomique sans fil",
    price: 59,
    categories: [
      { id: "accessories", name: "Accessoires" },
      { id: "ergonomics", name: "Ergonomie" },
    ],
    stock: { quantity: 30 },
  },
]);

// La commande embarque ses lignes et un snapshot du produit acheté
db.commands.insertMany([
  {
    _id: "command-1",
    customer: { id: "customer-1", name: "Alice Martin" },
    customerId: "customer-1",
    status: "paid",
    createdAt: new Date("2026-09-01T10:00:00Z"),
    lines: [
      { product: { id: "product-1", name: "Laptop Pro 14" }, quantity: 1, unitPrice: 1499 },
      { product: { id: "product-2", name: "Clavier mécanique" }, quantity: 1, unitPrice: 129 },
    ],
  },
  {
    _id: "command-2",
    customer: { id: "customer-1", name: "Alice Martin" },
    customerId: "customer-1",
    status: "pending",
    createdAt: new Date("2026-09-02T14:30:00Z"),
    lines: [
      { product: { id: "product-3", name: "Souris verticale" }, quantity: 2, unitPrice: 59 },
    ],
  },
]);
