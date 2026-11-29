const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 3000);
const PUBLIC_DIR = path.join(__dirname, "public");

let listings = [
  {
    id: 1,
    crop: "Wheat",
    quantity: "20 quintals",
    quality: "FAQ",
    location: "Sehore, Madhya Pradesh",
    price: "₹2,500 / quintal",
    seller: "Demo Farmer",
    status: "Available"
  },
  {
    id: 2,
    crop: "Soybean",
    quantity: "12 quintals",
    quality: "Good",
    location: "Bhopal, Madhya Pradesh",
    price: "₹4,300 / quintal",
    seller: "Demo Farmer 2",
    status: "Available"
  }
];

const marketPrices = [
  { crop: "Wheat", market: "Sehore", price: 2500, unit: "quintal", change: "+2.1%" },
  { crop: "Soybean", market: "Bhopal", price: 4300, unit: "quintal", change: "-0.8%" },
  { crop: "Gram", market: "Vidisha", price: 5600, unit: "quintal", change: "+1.4%" },
  { crop: "Mustard", market: "Sehore", price: 5900, unit: "quintal", change: "+0.5%" }
];

function send(res, status, body, type = "application/json; charset=utf-8") {
  res.writeHead(status, {
    "Content-Type": type,
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(type.includes("application/json") ? JSON.stringify(body) : body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", chunk => {
      data += chunk;
      if (data.length > 1e6) {
        reject(new Error("Request too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(data ? JSON.parse(data) : {});
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", reject);
  });
}

function safePath(urlPath) {
  const requested = decodeURIComponent(urlPath.split("?")[0]);
  const relative = requested === "/" ? "index.html" : requested.replace(/^\/+/, "");
  const resolved = path.resolve(PUBLIC_DIR, relative);
  return resolved.startsWith(PUBLIC_DIR) ? resolved : null;
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    return send(res, 204, {});
  }

  if (req.url === "/api/health" && req.method === "GET") {
    return send(res, 200, { status: "ok", app: "Kisan Vyapar Saathi AI" });
  }

  if (req.url === "/api/market" && req.method === "GET") {
    return send(res, 200, {
      source: "DEMO DATA — not live mandi prices",
      updatedAt: new Date().toISOString(),
      prices: marketPrices
    });
  }

  if (req.url === "/api/listings" && req.method === "GET") {
    return send(res, 200, { listings });
  }

  if (req.url === "/api/listings" && req.method === "POST") {
    try {
      const body = await readBody(req);
      const required = ["crop", "quantity", "location", "price"];
      const missing = required.filter(key => !String(body[key] || "").trim());
      if (missing.length) {
        return send(res, 400, { error: "Please fill in: " + missing.join(", ") });
      }

      const listing = {
        id: Date.now(),
        crop: String(body.crop).trim(),
        quantity: String(body.quantity).trim(),
        quality: String(body.quality || "Not specified").trim(),
        location: String(body.location).trim(),
        price: String(body.price).trim(),
        seller: "You",
        status: "Available"
      };
      listings.unshift(listing);
      return send(res, 201, { listing, message: "Your demo listing was added." });
    } catch (error) {
      return send(res, 400, { error: "Invalid request data." });
    }
  }

  const filePath = safePath(req.url);
  if (!filePath) {
    return send(res, 403, "Forbidden", "text/plain; charset=utf-8");
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      return send(res, 404, "Not found", "text/plain; charset=utf-8");
    }
    const extension = path.extname(filePath).toLowerCase();
    const types = {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "application/javascript; charset=utf-8",
      ".json": "application/json; charset=utf-8",
      ".svg": "image/svg+xml"
    };
    send(res, 200, data, types[extension] || "application/octet-stream");
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Kisan Vyapar Saathi AI running on port ${PORT}`);
});
