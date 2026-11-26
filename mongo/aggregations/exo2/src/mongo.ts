import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL!);

await client.connect();

const commands = client.db("marketplace").collection("commands")

const result = await commands.aggregate([
  // 1. Seulement les commandes payées (avant le $unwind : moins de documents)
  { $match: { status: "paid" } },
  // 2. Un document par ligne de commande
  { $unwind: "$lines" },
  // 3. Total de chaque ligne : quantité x prix unitaire
  {
    $project: {
      categoryId: "$lines.categoryId",
      lineTotal: { $multiply: ["$lines.quantity", "$lines.unitPrice"] },
    },
  },
  // 4. Somme par catégorie
  {
    $group: {
      _id: "$categoryId",
      revenue: { $sum: "$lineTotal" },
    },
  },
  // Bonus : la catégorie qui rapporte le plus en premier
  { $sort: { revenue: -1 } },
]).toArray();

console.log(result);

await client.close()
