import "dotenv/config";
import express from "express";
import cors from "cors";
import passport from "passport";
import session from "express-session";
import { appConfig } from "./config/app.config";
import connectToDatabase from "./config/database.config";
import { errorHandler } from "./middlewares/errorHandler.middleware";
import "./config/passport.config";
import authRoutes from "./routes/auth.route";
import userRoutes from "./routes/user.route";
import isAuthenticated from "./middlewares/isAuthenticated.middleware";
import workspaceRoutes from "./routes/workspace.route";
import memberRoutes from "./routes/member.route";
import projectRoutes from "./routes/project.route";
import taskRoutes from "./routes/task.route";

const app = express();
const BASE_PATH = appConfig.BASE_PATH;
const isProduction = appConfig.NODE_ENV === "production";

// Render/Railway etc. sit behind a proxy; needed so secure cookies are set over HTTPS
if (isProduction) app.set("trust proxy", 1);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    name: "session",
    secret: appConfig.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 24 * 60 * 60 * 1000, // 1 day
      secure: isProduction,
      httpOnly: true,
      // Frontend and backend live on different domains in production,
      // so the cookie must be allowed cross-site ("none" requires secure)
      sameSite: isProduction ? "none" : "lax",
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.use(
  cors({
    origin: appConfig.FRONTEND_ORIGIN,
    credentials: true,
  })
);


app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use(`${BASE_PATH}/auth`, authRoutes);
app.use(`${BASE_PATH}/user`,isAuthenticated, userRoutes);
app.use(`${BASE_PATH}/workspace`,isAuthenticated, workspaceRoutes);
app.use(`${BASE_PATH}/member`,isAuthenticated, memberRoutes);
app.use(`${BASE_PATH}/project`,isAuthenticated, projectRoutes);
app.use(`${BASE_PATH}/task`, isAuthenticated, taskRoutes);

app.use(errorHandler);

app.listen(appConfig.PORT, async () => {
  await connectToDatabase();
  console.log(
    `Server is running on PORT ${appConfig.PORT} in ${appConfig.NODE_ENV} mode`
  );
});
