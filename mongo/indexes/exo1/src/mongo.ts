import { MongoClient, type Document } from "mongodb";

const client = new MongoClient(process.env.MONGO_URL!);

await client.connect();

const products = client.db("marketplace").collection("products")

const filter = { "categories.id": "accessories" };

// Récupère le nom des étapes du plan gagnant (COLLSCAN, IXSCAN, FETCH...)
function stages(plan: Document | undefined): string[] {
  if (!plan) return [];
  const children = [plan.inputStage, ...(plan.inputStages ?? [])];
  return [plan.stage, ...children.flatMap(stages)].filter(Boolean);
}

async function explain(label: string) {
  const plan = await products.find(filter).explain("executionStats");
  const winningPlan = plan.queryPlanner.winningPlan.queryPlan ?? plan.queryPlanner.winningPlan;
  const stats = plan.executionStats;

  console.log(label, {
    stages: stages(winningPlan).join(" <- "),
    totalDocsExamined: stats.totalDocsExamined,
    totalKeysExamined: stats.totalKeysExamined,
    nReturned: stats.nReturned,
  });
}

// On repart d'une collection sans notre index (le script peut être relancé)
await products.dropIndexes();

// 0. Sans index : MongoDB doit parcourir toute la collection
await explain("Sans index :");

// 1. Créer un index sur le champ utilisé par le filtre
await products.createIndex({ "categories.id": 1 });

// 2. Relancer la recherche
const result = await products.find(filter).toArray();

console.log(result.map((product) => product.name));

// 3. Vérifier avec explain() que MongoDB utilise l'index
await explain("Avec index :");

await client.close()
