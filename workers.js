export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=UTF-8", "Cache-Control": "no-store" } });
    const readJson = async () => { const text = await request.text(); if (text.length > 1_000_000) throw new Error("Request is too large."); return JSON.parse(text || "{}"); };
    const requireKV = () => { if (!env.SHOP_KV) throw new Error("SHOP_KV binding is missing."); return env.SHOP_KV; };
    const getToken = () => (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const requireAdmin = async () => { const kv = requireKV(); const token = getToken(); if (!token || !(await kv.get("admin-token:" + token))) return false; return true; };
    const getOrders = async () => { const kv = requireKV(); const listed = await kv.list({ prefix: "order:", limit: 1000 }); const orders = []; for (const item of listed.keys) { const value = await kv.get(item.name, "json"); if (value) orders.push({ ...value, key: item.name }); } orders.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || ""))); return orders; };

    const DEFAULT_CATALOG = [
      { id: 1, name: "Turkish Apricot (Sulfured, Without Seed)", category: "Dried Fruit", packPrices: { "1000": 2800 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/turkish-apricot.jpg", alt: "Turkish Apricot" },
      { id: 2, name: "Double Layer Apricot (Sulfured, Multiple Layer)", category: "Dried Fruit", packPrices: { "1000": 3200 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/double-layer-apricot.jpg", alt: "Double Layer Apricot" },
      { id: 3, name: "Apricot Oil", category: "Oil", packPrices: { "500": 2500, "1000": 5000 }, rateBasisQty: 1000, rateBasisUnit: "ml", image: "/images/apricot-oil.jpg", alt: "Apricot Oil" },
      { id: 4, name: "Apricot Kernel Local", category: "Dry Fruit", packPrices: { "500": 1600, "1000": 3000 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/apricot-kernel.jpg", alt: "Apricot Kernel Local" },
      { id: 5, name: "Walnut Oil", category: "Oil", packPrices: { "1000": 9000 }, rateBasisQty: 1000, rateBasisUnit: "ml", image: "/images/walnut-oil.jpg", alt: "Walnut Oil" },
      { id: 6, name: "Raisins (Zerishik)", category: "Dried Fruit", packPrices: { "1000": 1800 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/raisins.jpg", alt: "Raisins Zerishik" },
      { id: 7, name: "Almond With Shell", category: "Dry Fruit", packPrices: { "1000": 2500 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/almond-shell.jpg", alt: "Almond With Shell" },
      { id: 8, name: "Almond Oil", category: "Oil", packPrices: { "1000": 8500 }, rateBasisQty: 1000, rateBasisUnit: "ml", image: "/images/almond-oil.jpg", alt: "Almond Oil" },
      { id: 9, name: "Dry Mulberry Black", category: "Dried Fruit", packPrices: { "1000": 900 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/mulberry-black.jpg", alt: "Dry Mulberry Black" },
      { id: 10, name: "Himalayan Cow Desi Ghee (Kilao)", category: "Desi Ghee", packPrices: { "1000": 3600 }, rateBasisQty: 1000, rateBasisUnit: "g", description: "گلگت بلتستان کے پہاڑی علاقوں میں پائے جانے والے خالص دیسی گائے کے دودھ سے تیار کردہ مکھن کا خالص گھی۔", use: "روٹی، پراٹھا، حلوہ میں استعمال کریں۔", benefits: "وٹامن اے، ڈی، ای سے بھرپور۔ ہاضمے کو بہتر بناتا ہے۔", image: "/images/cow-ghee.jpg", alt: "Himalayan Cow Desi Ghee" },
      { id: 11, name: "Russian Olive", category: "Dried Fruit", packPrices: { "1000": 2800 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/russian-olive.jpg", alt: "Russian Olive" },
      { id: 12, name: "Sea Buckthorn Jam", category: "Jam", packPrices: { "450": 1200 }, rateBasisQty: 450, rateBasisUnit: "g", image: "/images/seabuckthorn-jam.jpg", alt: "Sea Buckthorn Jam" },
      { id: 13, name: "Sea Buckthorn Diet Jam (Sugar Free)", category: "Jam", packPrices: { "450": 1500 }, rateBasisQty: 450, rateBasisUnit: "g", image: "/images/seabuckthorn-diet-jam.jpg", alt: "Sea Buckthorn Diet Jam" },
      { id: 14, name: "Sea Buckthorn Pulp", category: "Pulp", packPrices: { "1000": 4500 }, rateBasisQty: 1000, rateBasisUnit: "ml", image: "/images/seabuckthorn-pulp.jpg", alt: "Sea Buckthorn Pulp" },
      { id: 15, name: "Sea Buckthorn Oil", category: "Oil", packPrices: { "30": 4200, "50": 3750, "100": 6650 }, rateBasisQty: 100, rateBasisUnit: "ml", image: "/images/seabuckthorn-oil.jpg", alt: "Sea Buckthorn Oil" },
      { id: 16, name: "Sea Buckthorn Powder", category: "Powder", packPrices: { "500": 2200, "1000": 4100 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/seabuckthorn-powder.jpg", alt: "Sea Buckthorn Powder" },
      { id: 17, name: "Sea Buckthorn Dry Berry", category: "Dried Fruit", packPrices: { "500": 1300, "1000": 2500 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/seabuckthorn-berry.jpg", alt: "Sea Buckthorn Dry Berry" },
      { id: 18, name: "Cherry Jam", category: "Jam", packPrices: { "450": 1400 }, rateBasisQty: 450, rateBasisUnit: "g", image: "/images/cherry-jam.jpg", alt: "Cherry Jam" },
      { id: 19, name: "Apricot Jam", category: "Jam", packPrices: { "450": 1200 }, rateBasisQty: 450, rateBasisUnit: "g", image: "/images/apricot-jam.jpg", alt: "Apricot Jam" },
      { id: 20, name: "Mulberry Jam", category: "Jam", packPrices: { "450": 1300 }, rateBasisQty: 450, rateBasisUnit: "g", image: "/images/mulberry-jam.jpg", alt: "Mulberry Jam" },
      { id: 21, name: "Quince Jam", category: "Jam", packPrices: { "450": 1500 }, rateBasisQty: 450, rateBasisUnit: "g", image: "/images/quince-jam.jpg", alt: "Quince Jam" },
      { id: 22, name: "Plum Jam", category: "Jam", packPrices: { "450": 1300 }, rateBasisQty: 450, rateBasisUnit: "g", image: "/images/plum-jam.jpg", alt: "Plum Jam" },
      { id: 23, name: "Apple Jam GB", category: "Jam", packPrices: { "450": 850 }, rateBasisQty: 450, rateBasisUnit: "g", image: "/images/apple-jam.jpg", alt: "Apple Jam GB" },
      { id: 24, name: "Cumin (Local Zera)", category: "Spice", packPrices: { "500": 2300 }, rateBasisQty: 500, rateBasisUnit: "g", image: "/images/cumin.jpg", alt: "Cumin Local Zera" },
      { id: 25, name: "Mountain Honey", category: "Honey", packPrices: { "500": 2300, "1000": 4500 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/mountain-honey.jpg", alt: "Mountain Honey" },
      { id: 26, name: "Apricot Fruit Bar", category: "Dried Fruit", packPrices: { "500": 1800 }, rateBasisQty: 500, rateBasisUnit: "g", image: "/images/apricot-bar.jpg", alt: "Apricot Fruit Bar" },
      { id: 27, name: "Khubani Meetha GB", category: "Dried Fruit", packPrices: { "1000": 950 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/khubani-meetha.jpg", alt: "Khubani Meetha GB" },
      { id: 28, name: "Walnut Jumbo Size With Shell", category: "Dry Fruit", packPrices: { "1000": 2300 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/walnut-jumbo.jpg", alt: "Walnut Jumbo" },
      { id: 29, name: "Walnut Regular Size With Shell", category: "Dry Fruit", packPrices: { "1000": 1900 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/walnut-regular.jpg", alt: "Walnut Regular" },
      { id: 30, name: "Dry Mango", category: "Dried Fruit", packPrices: { "1000": 1800 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/dry-mango.jpg", alt: "Dry Mango" },
      { id: 31, name: "Plum", category: "Dried Fruit", packPrices: { "1000": 1800 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/plum.jpg", alt: "Plum" },
      { id: 32, name: "Dry Cherry", category: "Dried Fruit", packPrices: { "1000": 1500 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/dry-cherry.jpg", alt: "Dry Cherry" },
      { id: 33, name: "Kevi", category: "Dried Fruit", packPrices: { "1000": 1800 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/kevi.jpg", alt: "Kevi" },
      { id: 34, name: "Pure Honey White", category: "Honey", packPrices: { "500": 2200, "1000": 4200 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/honey-white.jpg", alt: "Pure Honey White" },
      { id: 35, name: "Sea Buckthorn Herbal Tea", category: "Herbal Tea", packPrices: { "500": 1800, "1000": 3500 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/seabuckthorn-tea.jpg", alt: "Sea Buckthorn Herbal Tea" },
      { id: 36, name: "Walnut Giri Fresh", category: "Dry Fruit", packPrices: { "500": 1800, "1000": 3400 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/walnut-giri.jpg", alt: "Walnut Giri Fresh" },
      { id: 37, name: "Almonds (Badam) With Shell", category: "Dry Fruit", packPrices: { "1000": 4400 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/badam-shell.jpg", alt: "Almonds Badam With Shell" },
      { id: 38, name: "Pine Nuts (Chilgoza) With Shell", category: "Dry Fruit", packPrices: { "500": 4200, "1000": 8000 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/chilgoza.jpg", alt: "Pine Nuts Chilgoza" },
      { id: 39, name: "Dried Aloo Bukhara (Prunes)", category: "Dried Fruit", packPrices: { "1000": 2800 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/aloo-bukhara.jpg", alt: "Dried Aloo Bukhara" },
      { id: 40, name: "Pistachios (Pista) With Shell", category: "Dry Fruit", packPrices: { "1000": 6200 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/pista.jpg", alt: "Pistachios Pista" },
      { id: 41, name: "Cashews (Kaju)", category: "Dry Fruit", packPrices: { "1000": 4500 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/kaju.jpg", alt: "Cashews Kaju" },
      { id: 42, name: "Dried Coconut", category: "Dried Fruit", packPrices: { "1000": 1600 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/coconut.jpg", alt: "Dried Coconut" },
      { id: 43, name: "Dried Peach (Aaroo)", category: "Dried Fruit", packPrices: { "1000": 1800 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/peach.jpg", alt: "Dried Peach Aaroo" },
      { id: 44, name: "Raisins (Kishmish)", category: "Dried Fruit", packPrices: { "1000": 2000 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/kishmish.jpg", alt: "Raisins Kishmish" },
      { id: 45, name: "Dried Apple", category: "Dried Fruit", packPrices: { "1000": 1400 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/dry-apple.jpg", alt: "Dried Apple" },
      { id: 46, name: "Dried Figs (Anjeer)", category: "Dried Fruit", packPrices: { "500": 1590, "1000": 3100 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/anjeer.jpg", alt: "Dried Figs Anjeer" },
      { id: 47, name: "Peanuts (Moongphali) With Shell", category: "Dry Fruit", packPrices: { "1000": 1200 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/moongphali.jpg", alt: "Peanuts Moongphali" },
      { id: 48, name: "Dates (Khajoor)", category: "Dried Fruit", packPrices: { "1000": 1800 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/khajoor.jpg", alt: "Dates Khajoor" },
      { id: 49, name: "GB Dried Apricot (Local) With Shell", category: "Dried Fruit", packPrices: { "1000": 2000 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/gb-apricot.jpg", alt: "GB Dried Apricot" },
      { id: 50, name: "GB Walnuts (Local) With Shell", category: "Dry Fruit", packPrices: { "1000": 1300 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/gb-walnut.jpg", alt: "GB Walnuts" },
      { id: 51, name: "GB Dry Fruit Mix", category: "Dry Fruit", packPrices: { "1000": 3800 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/dry-fruit-mix.jpg", alt: "GB Dry Fruit Mix" },
      { id: 52, name: "White Dried Mulberries", category: "Dried Fruit", packPrices: { "1000": 1100 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/mulberry-white.jpg", alt: "White Dried Mulberries" },
      { id: 53, name: "Tumburuk Himalayan Tea", category: "Herbal Tea", packPrices: { "250": 1100, "500": 2100, "1000": 4000 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/tumburuk-tea.jpg", alt: "Tumburuk Himalayan Tea" },
      { id: 54, name: "Black Buckwheat Flour", category: "Flour", packPrices: { "500": 1180, "1000": 2290 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/black-buckwheat.jpg", alt: "Black Buckwheat Flour" },
      { id: 55, name: "White Buckwheat Flour", category: "Flour", packPrices: { "500": 1180, "1000": 2290 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/white-buckwheat.jpg", alt: "White Buckwheat Flour" },
      { id: 56, name: "Original Aftabi SALAJIT", category: "Salajit", packPrices: { "10": 1500, "20": 3000, "30": 4500 }, rateBasisQty: 30, rateBasisUnit: "g", description: "Pure Aftabi SALAJIT Original. Skardu Himalaya se. Lab Tested, Sun Dried.", image: "/images/salajit.jpg", alt: "Original Aftabi Salajit" },
      { id: 57, name: "Himalayan Sea Buckthorn Berries", category: "Dried Fruit", packPrices: { "500": 1300, "1000": 2500 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/seabuckthorn-berries.jpg", alt: "Sea Buckthorn Berries" },
      { id: 58, name: "Dried Apricot Gift Pack", category: "Gift Pack", packPrices: { "500": 2400 }, rateBasisQty: 500, rateBasisUnit: "g", image: "/images/gift-pack.jpg", alt: "Dried Apricot Gift Pack" },
      { id: 59, name: "Himalayan Desi Herbal Tea", category: "Herbal Tea", packPrices: { "250": 700, "500": 1400 }, rateBasisQty: 500, rateBasisUnit: "g", image: "/images/herbal-tea.jpg", alt: "Himalayan Desi Herbal Tea" },
      { id: 60, name: "Wild Honey", category: "Honey", packPrices: { "500": 2300, "1000": 4000 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/wild-honey.jpg", alt: "Wild Honey" },
      { id: 61, name: "Himalayan Honey", category: "Honey", packPrices: { "500": 2900 }, rateBasisQty: 500, rateBasisUnit: "g", image: "/images/himalayan-honey.jpg", alt: "Himalayan Honey" },
      { id: 62, name: "Kelawo", category: "Dried Fruit", packPrices: { "1000": 1800 }, rateBasisQty: 1000, rateBasisUnit: "g", image: "/images/kelawo.jpg", alt: "Kelawo" },
      { id: 63, name: "Himalayan Yak Desi Ghee (Kilawo Special)", category: "Desi Ghee", packPrices: { "500": 1800, "1000": 3500 }, rateBasisQty: 1000, rateBasisUnit: "g", description: "گلگت بلتستان کے بلند و بالا پہاڑوں پر پائے جانے والے خالص یاک (Yak) کے دودھ سے تیار کردہ روایتی گھی۔", use: "روزانہ ایک سے دو چمچ استعمال کریں۔", benefits: "سردی میں جسم کو گرم رکھتا ہے اور توانائی فراہم کرتا ہے۔", image: "/images/yak-ghee.jpg", alt: "Himalayan Yak Desi Ghee" }
    ];

    const buildCatalog = async () => {
      const kv = requireKV();
      const overrides = (await kv.get("product-overrides", "json")) || {};
      const kvCatalog = (await kv.get("product-catalog", "json")) || [];
      const merged = DEFAULT_CATALOG.map((p) => {
        const copy = JSON.parse(JSON.stringify(p));
        if (overrides[copy.id]) {
          const o = overrides[copy.id];
          if (o.priceValue !== undefined && o.priceValue !== "") copy.priceValue = String(o.priceValue);
          if (o.packPrices && typeof o.packPrices === "object") copy.packPrices = { ...copy.packPrices, ...o.packPrices };
        }
        return copy;
      });
      if (Array.isArray(kvCatalog) && kvCatalog.length) {
        const byId = new Map(merged.map((p) => [p.id, p]));
        for (const p of kvCatalog) {
          if (!byId.has(p.id)) merged.push(p);
          else {
            const existing = byId.get(p.id);
            merged[merged.indexOf(existing)] = { ...existing, ...p };
          }
        }
      }
      return merged;
    };

    try {
      if (path.startsWith("/api/")) {
        if (!env.SHOP_KV) return json({ error: "SHOP_KV binding is not configured." }, 500);
        if (request.method === "GET" && path === "/api/products") {
          const overrides = (await env.SHOP_KV.get("product-overrides", "json")) || {};
          const catalog = await buildCatalog();
          return json({ overrides, catalog });
        }
        if (request.method === "GET" && path === "/api/happy-customers") {
          const count = Number(await env.SHOP_KV.get("happy-customer-count")) || 1890;
          return json({ count });
        }
        if (request.method === "POST" && path === "/api/orders") {
          const body = await readJson();
          if (!body.orderId || !body.name || !body.phone || !Array.isArray(body.items) || !body.items.length) return json({ error: "Order details are incomplete." }, 400);
          const safeId = String(body.orderId).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80);
          const key = "order:" + Date.now() + ":" + safeId;
          const order = {
            orderId: safeId, createdAt: body.createdAt || new Date().toISOString(), name: String(body.name).slice(0, 120), phone: String(body.phone).slice(0, 40), location: String(body.location || "").slice(0, 160), address: String(body.address || "").slice(0, 500), payment: String(body.payment || "").slice(0, 100), notes: String(body.notes || "").slice(0, 1000),
            items: body.items.slice(0, 100).map((item) => ({ id: Number(item.id) || null, name: String(item.name || "").slice(0, 160), grams: Number(item.grams) || 0, unit: String(item.unit || "g").slice(0, 8), qty: Math.max(1, Math.min(999, Number(item.qty) || 1)), packPrice: item.packPrice === null ? null : Number(item.packPrice), category: String(item.category || "").slice(0, 100) })),
            total: Number(body.total) || 0, totalPending: Boolean(body.totalPending), status: "New", paymentStatus: "Pending"
          };
          await env.SHOP_KV.put(key, JSON.stringify(order));
          return json({ ok: true, orderId: safeId }, 201);
        }
        if (request.method === "POST" && path === "/api/admin/login") {
          if (!env.ADMIN_PASSWORD) return json({ error: "ADMIN_PASSWORD secret is not configured." }, 500);
          const body = await readJson();
          if (typeof body.password !== "string" || body.password !== env.ADMIN_PASSWORD) return json({ error: "Incorrect admin password." }, 401);
          const token = crypto.randomUUID() + crypto.randomUUID().replace(/-/g, "");
          await env.SHOP_KV.put("admin-token:" + token, "1", { expirationTtl: 14400 });
          return json({ token, expiresIn: 14400 });
        }
        if (path.startsWith("/api/admin/")) {
          if (!(await requireAdmin())) return json({ error: "Admin login required or session expired." }, 401);
          if (request.method === "POST" && path === "/api/admin/happy-customers/increment") {
            const current = Number(await env.SHOP_KV.get("happy-customer-count")) || 1890;
            const next = current + 1;
            await env.SHOP_KV.put("happy-customer-count", String(next));
            return json({ ok: true, count: next });
          }
          if (request.method === "POST" && path === "/api/admin/seed-rates") {
            await env.SHOP_KV.put("product-catalog", JSON.stringify(DEFAULT_CATALOG));
            await env.SHOP_KV.delete("product-overrides");
            return json({ ok: true, seeded: DEFAULT_CATALOG.length });
          }
          if (request.method === "PUT" && path === "/api/admin/products") {
            const body = await readJson();
            if (!body.overrides || typeof body.overrides !== "object" || Array.isArray(body.overrides)) return json({ error: "Invalid payload" }, 400);
            const clean = {};
            for (const [id, item] of Object.entries(body.overrides)) {
              if (!/^\d+$/.test(id) || !item || typeof item !== "object") continue;
              const priceValue = item.priceValue === "" ? "" : Number(item.priceValue);
              if (priceValue !== "" && (!Number.isFinite(priceValue) || priceValue < 0)) return json({ error: "Invalid rate" }, 400);
              const packPrices = item.packPrices || {};
              const cleanPacks = {};
              for (const [size, value] of Object.entries(packPrices)) {
                const amount = Number(value);
                if (!/^\d+(\.\d+)?$/.test(size) || !Number.isFinite(amount) || amount < 0) return json({ error: "Invalid pack price" }, 400);
                cleanPacks[size] = amount;
              }
              clean[id] = { priceValue: priceValue === "" ? "" : String(priceValue), packPrices: cleanPacks };
            }
            await env.SHOP_KV.put("product-overrides", JSON.stringify(clean));
            return json({ ok: true, count: Object.keys(clean).length });
          }
          if (request.method === "GET" && path === "/api/admin/orders") return json({ orders: await getOrders() });
          if (request.method === "PATCH" && path === "/api/admin/orders") {
            const body = await readJson();
            const key = String(body.key || "");
            if (!key.startsWith("order:")) return json({ error: "Invalid key" }, 400);
            const order = await env.SHOP_KV.get(key, "json");
            if (!order) return json({ error: "Order not found" }, 404);
            const statuses = ["New", "Confirmed", "Processing", "Dispatched", "Completed", "Cancelled"];
            const paymentStatuses = ["Pending", "Paid", "Failed"];
            if (body.status && statuses.includes(body.status)) order.status = body.status;
            if (body.paymentStatus && paymentStatuses.includes(body.paymentStatus)) order.paymentStatus = body.paymentStatus;
            await env.SHOP_KV.put(key, JSON.stringify(order));
            return json({ ok: true });
          }
          if (request.method === "GET" && path === "/api/admin/backup") {
            const overrides = (await env.SHOP_KV.get("product-overrides", "json")) || {};
            const catalog = await buildCatalog();
            return json({ format: "GBOP_BACKUP_V1", createdAt: new Date().toISOString(), catalog, overrides, orders: await getOrders() });
          }
          if (request.method === "POST" && path === "/api/admin/restore") {
            const body = await readJson();
            if (body.format !== "GBOP_BACKUP_V1" || !body.overrides || typeof body.overrides !== "object" || !Array.isArray(body.orders)) return json({ error: "Invalid backup file" }, 400);
            await env.SHOP_KV.put("product-overrides", JSON.stringify(body.overrides));
            if (Array.isArray(body.catalog)) await env.SHOP_KV.put("product-catalog", JSON.stringify(body.catalog));
            const existing = await env.SHOP_KV.list({ prefix: "order:", limit: 1000 });
            for (const item of existing.keys) await env.SHOP_KV.delete(item.name);
            for (const order of body.orders.slice(0, 1000)) {
              const id = String(order.orderId || crypto.randomUUID()).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80);
              const key = "order:restore:" + Date.now() + ":" + id;
              const cleanOrder = { ...order }; delete cleanOrder.key;
              await env.SHOP_KV.put(key, JSON.stringify(cleanOrder));
            }
            return json({ ok: true, restoredOrders: Math.min(body.orders.length, 1000) });
          }
          return json({ error: "Admin endpoint not found." }, 404);
        }
        return json({ error: "API endpoint not found." }, 404);
      }

      if (!env.ASSETS) return new Response("ASSETS binding is missing.", { status: 500 });

      let _r = await env.ASSETS.fetch(request);
      let _ct = _r.headers.get("content-type") || "";
      if (_ct.includes("text/html")) {
        let _h = await _r.text();
        const sticker = `<style>#happyCustomerSticker{display:inline-flex;align-items:center;gap:8px;margin-left:12px;padding:8px 14px;border:1px solid #d7bd72;border-radius:20px;background:linear-gradient(135deg,#fff9df,#f4e2a8);color:#17452f;box-shadow:0 4px 12px rgba(0,0,0,0.1);font-family:'Segoe UI',Arial,sans-serif;vertical-align:middle;white-space:nowrap;transition:all 0.3s ease;}#happyCustomerSticker:hover{transform:translateY(-2px);box-shadow:0 6px 16px rgba(0,0,0,0.15);}#happyCustomerSticker .hc-copy{display:flex;flex-direction:column;gap:4px;}#happyCustomerSticker .hc-label{letter-spacing:0.5px;font-size:11px;font-weight:700;color:#4a6b57;}#happyCustomerSticker .hc-number{font-size:20px;font-weight:800;color:#17452f;}#happyCustomerSticker button{border:0;border-radius:50%;background:#17452f;color:white;font-size:18px;line-height:26px;width:28px;height:28px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background 0.2s;}#happyCustomerSticker button:hover{background:#0f2e1f;}#happyCustomerSticker button:disabled{opacity:0.5;cursor:wait;}@media(max-width:520px){#happyCustomerSticker{gap:6px;margin-left:8px;padding:6px 10px;}#happyCustomerSticker .hc-label{font-size:9px;}#happyCustomerSticker .hc-number{font-size:16px;}#happyCustomerSticker button{width:24px;height:24px;font-size:16px;}}</style><script>(()=>{const addSticker=()=>{const cart=document.getElementById('cartOpen')||document.querySelector('.cart-icon')||document.querySelector('[href*="cart"]');if(!cart||document.getElementById('happyCustomerSticker'))return;const box=document.createElement('div');box.id='happyCustomerSticker';box.innerHTML='<span aria-hidden="true" style="font-size: 16px; color: #d13c3c;">♥</span><span class="hc-copy"><span class="hc-label">HAPPY CUSTOMERS</span><span class="hc-number" id="happyCustomerCount">1,890</span></span><button type="button" id="happyCustomerPlus" title="Admin: add one happy customer">+</button>';cart.insertAdjacentElement('afterend',box);const number=box.querySelector('#happyCustomerCount');const plus=box.querySelector('#happyCustomerPlus');fetch('/api/happy-customers',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{if(d&&Number.isFinite(Number(d.count)))number.textContent=Number(d.count).toLocaleString('en-US');}).catch(()=>{});plus.addEventListener('click',async()=>{const password=prompt('Admin password to increase Happy Customer counter:');if(!password)return;plus.disabled=true;try{const login=await fetch('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password})});if(!login.ok)throw new Error('Incorrect admin password.');const auth=await login.json();const result=await fetch('/api/admin/happy-customers/increment',{method:'POST',headers:{'Authorization':'Bearer '+auth.token}});const data=await result.json();if(!result.ok)throw new Error(data.error||'Could not update counter.');number.textContent=Number(data.count).toLocaleString('en-US');}catch(e){alert(e.message||'Counter update failed.');}finally{plus.disabled=false;}});};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addSticker);else addSticker();})();</script>`;
        _h = _h.replace("</body>", sticker + "</body>");
        _h = _h.replace("</head>", "<style>html,body{overflow-x:hidden!important;max-width:100vw!important}*{max-width:100vw!important;box-sizing:border-box!important}img,video{max-width:100%!important;height:auto!important}</style></head>");
        return new Response(_h, { headers: _r.headers, status: _r.status });
      }
      return _r;
    } catch (error) {
      return json({ error: error && error.message ? error.message : "Unexpected server error." }, 500);
    }
  }
};
