import { GlideClient, TimeUnit } from "@valkey/valkey-glide";

// Exercice : choisir une structure Valkey pour chaque besoin
const valkey = await GlideClient.createClient({
  addresses: [{ host: process.env.VALKEY_HOST!, port: 6379 }],
});

// 1. Nombre de vues d'un produit -> String + INCR (atomique)
await valkey.set("counter:product:1:views", "0");
await valkey.incr("counter:product:1:views");
console.log("1. vues :", await valkey.incrBy("counter:product:1:views", 10));

// 2. Champs d'une session utilisateur -> Hash (+ TTL de 30 min)
await valkey.hset("session:abc", { userId: "user:1", cart: "cart:customer:1", lang: "fr" });
await valkey.expire("session:abc", 1800);
console.log("2. session :", await valkey.hgetall("session:abc"), "TTL", await valkey.ttl("session:abc"));

// 3. Les 20 derniers produits consultés -> List (LPUSH + LTRIM pour garder 20 éléments)
await valkey.del(["recent:customer:1"]);
for (const id of [1, 2, 3, 4, 5]) {
  await valkey.lpush("recent:customer:1", [`product:${id}`]);
  await valkey.ltrim("recent:customer:1", 0, 19);
}
console.log("3. récents :", await valkey.lrange("recent:customer:1", 0, -1));

// 4. Savoir si un utilisateur est connecté -> Set + SISMEMBER
await valkey.sadd("online:users", ["user:1", "user:2"]);
console.log("4. user:1 connecté ?", await valkey.sismember("online:users", "user:1"));

// 5. Produits les plus consultés -> Sorted Set (score = nombre de vues)
await valkey.zadd("leaderboard:products", [
  { element: "product:1", score: 120 },
  { element: "product:2", score: 42 },
  { element: "product:3", score: 980 },
]);
await valkey.zincrby("leaderboard:products", 1, "product:2");
console.log(
  "5. top :",
  await valkey.zrangeWithScores("leaderboard:products", { start: 0, end: 9 }, { reverse: true }),
);

// 6. Cache d'une fiche produit complète -> String JSON avec expiration
await valkey.set(
  "cache:product:1",
  JSON.stringify({ id: "product-1", name: "Laptop Pro 14", price: 1499 }),
  { expiry: { type: TimeUnit.Seconds, count: 60 } }, // = EX 60
);
console.log("6. cache :", JSON.parse(String(await valkey.get("cache:product:1"))));

valkey.close();
