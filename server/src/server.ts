import { env } from "./config/env";
import { createApp } from "./app";

const app = createApp();

app.listen(env.port, () => {
  console.log(`🎓 Scholarship Hub API running at http://localhost:${env.port}/api`);
});
