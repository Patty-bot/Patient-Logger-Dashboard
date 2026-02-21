import "dotenv/config";
import { createApp } from "./app.js";

const port = Number(process.env.PORT || 3000);
const app = createApp();

app.listen(port, () => {
  console.log(`Backend API running on http://localhost:${port}`);
  console.log(`Swagger docs at http://localhost:${port}/docs`);
});
