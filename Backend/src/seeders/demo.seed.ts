/**
 * Demo data seeder.
 *
 * Creates demo users, workspaces, members, projects and tasks so the app
 * doesn't look empty. It is safe to re-run: it only deletes data that belongs
 * to the demo users (emails ending in DEMO_DOMAIN) and leaves real users alone.
 *
 *   npm run seed:demo
 *
 * Optional: set SEED_JOIN_EMAIL=<your login email> to also add your own
 * (already registered) account to the demo workspaces as an ADMIN.
 */
import "dotenv/config";
import mongoose from "mongoose";
import connectToDatabase from "../config/database.config";
import { roleConfig, RoleEnum } from "../config/role-permission.config";
import { accountProviderConfig } from "../config/accountProvider.config";
import { TaskPriorityEnum, TaskStatusEnum } from "../config/task.config";
import { RolePermission } from "../utils/role-permission";
import UserModel from "../models/user.model";
import AccountModel from "../models/account.model";
import WorkspaceModel from "../models/workspace.model";
import MemberModel from "../models/member.model";
import ProjectModel from "../models/project.model";
import TaskModel from "../models/task.model";
import RoleModel from "../models/role-permission.model";

const DEMO_DOMAIN = "demo.teamflow.dev";
const DEMO_PASSWORD = "Demo@1234";

const daysFromNow = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(17, 0, 0, 0);
  return d;
};

const USERS = [
  { key: "alex", name: "Alex Carter" },
  { key: "priya", name: "Priya Sharma" },
  { key: "marcus", name: "Marcus Lee" },
  { key: "sofia", name: "Sofia Martinez" },
  { key: "daniel", name: "Daniel Kim" },
  { key: "aisha", name: "Aisha Khan" },
  { key: "ryan", name: "Ryan Patel" },
] as const;
type UserKey = (typeof USERS)[number]["key"];

type TaskSeed = {
  title: string;
  description: string;
  status: TaskStatusEnum;
  priority: TaskPriorityEnum;
  due: number | null; // days from today
  assignee: UserKey | null;
};

type ProjectSeed = {
  name: string;
  emoji: string;
  description: string;
  createdBy: UserKey;
  tasks: TaskSeed[];
};

type WorkspaceSeed = {
  name: string;
  description: string;
  owner: UserKey;
  members: { user: UserKey; role: RoleEnum }[];
  projects: ProjectSeed[];
};

const WORKSPACES: WorkspaceSeed[] = [
  {
    name: "Acme Product Team",
    description: "Core product, engineering and design work for the Acme platform.",
    owner: "alex",
    members: [
      { user: "priya", role: "ADMIN" },
      { user: "marcus", role: "MEMBER" },
      { user: "sofia", role: "MEMBER" },
      { user: "daniel", role: "MEMBER" },
      { user: "ryan", role: "MEMBER" },
    ],
    projects: [
      {
        name: "Website Redesign",
        emoji: "🎨",
        description: "Refresh the marketing site with the new brand system and improve conversion.",
        createdBy: "alex",
        tasks: [
          { title: "Audit current site analytics", description: "Pull bounce rate, top pages and funnel drop-off from the last 90 days.", status: "DONE", priority: "MEDIUM", due: -14, assignee: "priya" },
          { title: "Create wireframes for homepage", description: "Low-fidelity wireframes for hero, features and pricing sections.", status: "DONE", priority: "HIGH", due: -7, assignee: "sofia" },
          { title: "Design high-fidelity mockups", description: "Apply new brand colors and typography to approved wireframes.", status: "IN_REVIEW", priority: "HIGH", due: 2, assignee: "sofia" },
          { title: "Build responsive navigation", description: "Mobile-first navbar with dropdown menus and accessible focus states.", status: "IN_PROGRESS", priority: "MEDIUM", due: 5, assignee: "marcus" },
          { title: "Implement pricing page", description: "Three-tier pricing table with monthly/yearly toggle.", status: "TODO", priority: "MEDIUM", due: 10, assignee: "marcus" },
          { title: "Write SEO meta descriptions", description: "Meta titles and descriptions for the top 20 pages.", status: "TODO", priority: "LOW", due: 12, assignee: "ryan" },
          { title: "Set up A/B test for hero CTA", description: "Test 'Start free trial' vs 'Get a demo'.", status: "BACKLOG", priority: "LOW", due: null, assignee: null },
          { title: "Lighthouse performance pass", description: "Get all key pages above 90 on mobile.", status: "BACKLOG", priority: "MEDIUM", due: 20, assignee: "daniel" },
        ],
      },
      {
        name: "Mobile App v2",
        emoji: "📱",
        description: "Second major release of the iOS and Android apps with offline support.",
        createdBy: "priya",
        tasks: [
          { title: "Define v2 feature scope", description: "Finalize the feature list with stakeholders.", status: "DONE", priority: "HIGH", due: -20, assignee: "priya" },
          { title: "Offline sync architecture", description: "Design local cache and conflict resolution strategy.", status: "IN_PROGRESS", priority: "HIGH", due: 3, assignee: "daniel" },
          { title: "Push notification service", description: "Integrate FCM/APNs for task reminders.", status: "IN_PROGRESS", priority: "MEDIUM", due: 7, assignee: "marcus" },
          { title: "Dark mode support", description: "Theme tokens and dark palette across all screens.", status: "TODO", priority: "LOW", due: 15, assignee: "sofia" },
          { title: "Fix login crash on Android 14", description: "Crash when returning from Google sign-in on some devices.", status: "IN_REVIEW", priority: "HIGH", due: -1, assignee: "daniel" },
          { title: "App Store screenshots", description: "Prepare localized screenshots for the listing.", status: "BACKLOG", priority: "LOW", due: null, assignee: "ryan" },
          { title: "Beta testing with 50 users", description: "Recruit testers via TestFlight and Play Console.", status: "TODO", priority: "MEDIUM", due: 18, assignee: "priya" },
        ],
      },
      {
        name: "API Platform",
        emoji: "⚙️",
        description: "Public REST API, developer docs and rate limiting.",
        createdBy: "alex",
        tasks: [
          { title: "Design API authentication", description: "API keys with scoped permissions and rotation.", status: "DONE", priority: "HIGH", due: -10, assignee: "daniel" },
          { title: "Implement rate limiting", description: "Token bucket per API key, 1000 req/min default.", status: "IN_PROGRESS", priority: "HIGH", due: 4, assignee: "daniel" },
          { title: "Write OpenAPI spec", description: "Document all v1 endpoints with examples.", status: "IN_REVIEW", priority: "MEDIUM", due: 1, assignee: "marcus" },
          { title: "Developer portal landing page", description: "Getting-started guide and API key dashboard.", status: "TODO", priority: "MEDIUM", due: 14, assignee: "sofia" },
          { title: "Webhook delivery retries", description: "Exponential backoff with dead-letter queue.", status: "BACKLOG", priority: "MEDIUM", due: null, assignee: null },
          { title: "Load test endpoints", description: "Run k6 tests to validate p95 latency under load.", status: "TODO", priority: "HIGH", due: 9, assignee: "alex" },
        ],
      },
      {
        name: "Q4 Customer Onboarding",
        emoji: "🚀",
        description: "Smooth first-week experience for new customers.",
        createdBy: "priya",
        tasks: [
          { title: "Welcome email sequence", description: "5-email drip over the first two weeks.", status: "DONE", priority: "MEDIUM", due: -5, assignee: "ryan" },
          { title: "In-app product tour", description: "Interactive walkthrough of workspaces, projects and tasks.", status: "IN_PROGRESS", priority: "HIGH", due: 6, assignee: "sofia" },
          { title: "Onboarding checklist widget", description: "Progress checklist shown on the dashboard.", status: "TODO", priority: "MEDIUM", due: 11, assignee: "marcus" },
          { title: "Customer kickoff call template", description: "Agenda and slides for enterprise kickoffs.", status: "DONE", priority: "LOW", due: -3, assignee: "priya" },
          { title: "Measure time-to-first-task", description: "Track and report activation metric weekly.", status: "BACKLOG", priority: "LOW", due: null, assignee: "alex" },
        ],
      },
    ],
  },
  {
    name: "Marketing Hub",
    description: "Campaigns, content and brand for the marketing team.",
    owner: "priya",
    members: [
      { user: "alex", role: "ADMIN" },
      { user: "aisha", role: "MEMBER" },
      { user: "ryan", role: "MEMBER" },
    ],
    projects: [
      {
        name: "Holiday Campaign",
        emoji: "🎄",
        description: "End-of-year promo across email, social and paid ads.",
        createdBy: "priya",
        tasks: [
          { title: "Campaign creative brief", description: "Goals, audience, key messages and budget.", status: "DONE", priority: "HIGH", due: -8, assignee: "priya" },
          { title: "Design social media assets", description: "Instagram, LinkedIn and X formats.", status: "IN_PROGRESS", priority: "HIGH", due: 3, assignee: "aisha" },
          { title: "Set up Google Ads campaign", description: "Search and display campaigns with holiday keywords.", status: "TODO", priority: "MEDIUM", due: 6, assignee: "ryan" },
          { title: "Holiday email newsletter", description: "Write copy and build template.", status: "IN_REVIEW", priority: "MEDIUM", due: 2, assignee: "aisha" },
          { title: "Post-campaign report", description: "ROI and channel performance summary.", status: "BACKLOG", priority: "LOW", due: 35, assignee: "priya" },
        ],
      },
      {
        name: "Blog Content Calendar",
        emoji: "✍️",
        description: "Two posts per week on productivity and team collaboration.",
        createdBy: "aisha",
        tasks: [
          { title: "10 tips for remote team standups", description: "Long-form post with examples.", status: "DONE", priority: "MEDIUM", due: -4, assignee: "aisha" },
          { title: "Case study: how Acme ships faster", description: "Interview the product team and write it up.", status: "IN_PROGRESS", priority: "HIGH", due: 5, assignee: "ryan" },
          { title: "Kanban vs Scrum explainer", description: "Comparison post with diagrams.", status: "TODO", priority: "LOW", due: 12, assignee: "aisha" },
          { title: "Refresh old posts for SEO", description: "Update the top 10 posts from last year.", status: "BACKLOG", priority: "LOW", due: null, assignee: null },
        ],
      },
    ],
  },
];

const emailFor = (key: string) => `${key}@${DEMO_DOMAIN}`;

const ensureRoles = async () => {
  for (const name of Object.keys(RolePermission) as RoleEnum[]) {
    await RoleModel.updateOne(
      { name },
      { $setOnInsert: { name, permissions: RolePermission[name] } },
      // the schema's permissions default() needs a document; we set it explicitly
      { upsert: true, setDefaultsOnInsert: false }
    );
  }
  const roles = await RoleModel.find({});
  return Object.fromEntries(roles.map((r) => [r.name, r._id])) as Record<
    RoleEnum,
    mongoose.Types.ObjectId
  >;
};

const clearDemoData = async () => {
  const demoUsers = await UserModel.find({
    email: { $regex: `@${DEMO_DOMAIN.replace(/\./g, "\\.")}$` },
  }).select("_id");
  const userIds = demoUsers.map((u) => u._id);
  if (!userIds.length) return;

  const workspaces = await WorkspaceModel.find({ ownerId: { $in: userIds } }).select("_id");
  const workspaceIds = workspaces.map((w) => w._id);

  await TaskModel.deleteMany({ workspaceId: { $in: workspaceIds } });
  await ProjectModel.deleteMany({ workspaceId: { $in: workspaceIds } });
  await MemberModel.deleteMany({
    $or: [{ workspaceId: { $in: workspaceIds } }, { userId: { $in: userIds } }],
  });
  await WorkspaceModel.deleteMany({ _id: { $in: workspaceIds } });
  await AccountModel.deleteMany({ userId: { $in: userIds } });
  await UserModel.deleteMany({ _id: { $in: userIds } });
  console.log(`Removed previous demo data (${userIds.length} users, ${workspaceIds.length} workspaces)`);
};

const seedDemo = async () => {
  console.log("Demo seeding started...");
  await connectToDatabase();

  const roleIds = await ensureRoles();
  await clearDemoData();

  // Users + email accounts (save() so the password pre-save hook hashes it)
  const users = {} as Record<UserKey, mongoose.Types.ObjectId>;
  for (const u of USERS) {
    const user = await new UserModel({
      name: u.name,
      email: emailFor(u.key),
      password: DEMO_PASSWORD,
      lastLogin: daysFromNow(-1),
    }).save();
    await AccountModel.create({
      userId: user._id,
      provider: accountProviderConfig.EMAIL,
      providerId: user.email,
    });
    users[u.key] = user._id as mongoose.Types.ObjectId;
  }
  console.log(`Created ${USERS.length} users`);

  const firstWorkspaceOf = {} as Record<UserKey, mongoose.Types.ObjectId>;
  let projectCount = 0;
  let taskCount = 0;
  const workspaceIds: mongoose.Types.ObjectId[] = [];

  for (const ws of WORKSPACES) {
    const workspace = await WorkspaceModel.create({
      name: ws.name,
      description: ws.description,
      ownerId: users[ws.owner],
    });
    const wsId = workspace._id as mongoose.Types.ObjectId;
    workspaceIds.push(wsId);

    const memberships = [{ user: ws.owner, role: "OWNER" as RoleEnum }, ...ws.members];
    await MemberModel.insertMany(
      memberships.map((m, i) => ({
        userId: users[m.user],
        workspaceId: wsId,
        role: roleIds[m.role],
        joinedAt: daysFromNow(-60 + i * 5),
      }))
    );
    for (const m of memberships) firstWorkspaceOf[m.user] ??= wsId;

    for (const p of ws.projects) {
      const project = await ProjectModel.create({
        name: p.name,
        emoji: p.emoji,
        description: p.description,
        workspaceId: wsId,
        createdBy: users[p.createdBy],
      });
      projectCount++;

      // create() one by one so each gets its generated unique taskCode
      for (const t of p.tasks) {
        await TaskModel.create({
          title: t.title,
          description: t.description,
          status: t.status,
          priority: t.priority,
          dueDate: t.due === null ? null : daysFromNow(t.due),
          projectId: project._id,
          workspaceId: wsId,
          assignedTo: t.assignee ? users[t.assignee] : null,
          createdBy: users[p.createdBy],
        });
        taskCount++;
      }
    }
  }

  for (const u of USERS) {
    await UserModel.updateOne(
      { _id: users[u.key] },
      { currentWorkSpace: firstWorkspaceOf[u.key] ?? null }
    );
  }

  // Optionally add a real (already registered) user to the demo workspaces
  const joinEmail = process.env.SEED_JOIN_EMAIL?.trim().toLowerCase();
  if (joinEmail) {
    const me = await UserModel.findOne({ email: joinEmail });
    if (!me) {
      console.warn(`SEED_JOIN_EMAIL user "${joinEmail}" not found - register first, then re-run.`);
    } else {
      for (const wsId of workspaceIds) {
        await MemberModel.updateOne(
          { userId: me._id, workspaceId: wsId },
          { $setOnInsert: { role: roleIds.ADMIN, joinedAt: new Date() } },
          { upsert: true }
        );
      }
      console.log(`Added ${joinEmail} as ADMIN to the demo workspaces`);
    }
  }

  console.log(
    `Created ${WORKSPACES.length} workspaces, ${projectCount} projects, ${taskCount} tasks`
  );
  console.log("\nDemo logins (password for all: " + DEMO_PASSWORD + "):");
  for (const u of USERS) console.log(`  ${u.name.padEnd(16)} ${emailFor(u.key)}`);
};

seedDemo()
  .then(async () => {
    await mongoose.disconnect();
    console.log("\nDemo seeding completed successfully");
    process.exit(0);
  })
  .catch(async (error) => {
    console.error("Demo seeding failed:", error);
    await mongoose.disconnect();
    process.exit(1);
  });
