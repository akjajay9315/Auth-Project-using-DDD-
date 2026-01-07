delete process.env.PORT;
require("dotenv").config();

console.log("✅ server.js loaded");

const app = require("./app");

console.log("✅ app imported", app);

const PORT = 8080;
console.log("final PORT:", PORT);

app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
});
