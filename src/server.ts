import { runServer } from "./app.js";
import { env } from "./config/env.js";

const app = runServer();

app.listen(env.port, () => {
  console.log(`server listening on http://localhost:${env.port}`);
});