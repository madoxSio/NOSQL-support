import postgres from "postgres";

const sql = postgres(process.env.POSTGRES_URL!);

// Premier test : lire un produit
const [product] = await sql`
  SELECT *
  FROM products
  LIMIT 1
`;

console.log(product);

// Achats d'un client : on reconstruit la vue métier avec des JOIN
const purchases = await sql`
  SELECT
    c.id AS "customerId",
    c.name AS "customerName",
    cmd.id AS "commandId",
    cmd.status AS "commandStatus",
    cl.id AS "commandLineId",
    cl.quantity AS "quantity",
    cl.unit_price AS "unitPrice",
    p.id AS "productId",
    p.name AS "productName"
  FROM customers c
  JOIN commands cmd
    ON cmd.customer_id = c.id
  JOIN command_lines cl
    ON cl.command_id = cmd.id
  JOIN products p
    ON p.id = cl.product_id
  WHERE c.id = 1
`;

// Une ligne par CommandLine : les infos client/commande sont répétées
console.table(purchases);

await sql.end();
