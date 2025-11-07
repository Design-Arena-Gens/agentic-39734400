"use client";

import { useMemo, useState } from "react";
import {
  BrainCircuit,
  CalendarClock,
  CheckCircle2,
  Flame,
  ListTodo,
  Sparkles,
  Target,
} from "lucide-react";

type DisciplineArea = "Fitness" | "Learning" | "Career" | "Restoration";

type Blueprint = {
  identity: string;
  keystoneHabit: string;
  habitIdeas: { title: string; description: string }[];
  pulseChecks: string[];
  accountability: string;
  reset: string;
  weeklyFocus: { title: string; detail: string }[];
  quickWins: string[];
};

type RoutineBlock = {
  label: string;
  detail: string;
  duration: number;
};

const AREA_BLUEPRINTS: Record<DisciplineArea, Blueprint> = {
  Fitness: {
    identity: "I am the person who trains even when the motivation is low.",
    keystoneHabit: "Lay out your workout gear and water the night before.",
    habitIdeas: [
      {
        title: "Activation Set",
        description: "2 minutes of mobility to signal your body it's time to work.",
      },
      {
        title: "First Rep Rule",
        description: "Start with a single rep to beat inertia, then ride the momentum.",
      },
      {
        title: "Fuel Check",
        description: "Prepare a post-session meal or shake immediately after training.",
      },
    ],
    pulseChecks: [
      "Did I show up when I said I would?",
      "Did I complete the first intentional rep?",
      "Did I log what happened without judgment?",
    ],
    accountability: "Share a quick training log photo or message to an accountability partner.",
    reset: "5-minute walk with breathing focus to shake off a missed session.",
    weeklyFocus: [
      { title: "Stack the Start", detail: "Guard your first training slot of the week." },
      { title: "Refine Technique", detail: "Invest 10 minutes reviewing form videos." },
      { title: "Fuel Recovery", detail: "Set bedtime reminders aligned with training load." },
    ],
    quickWins: [
      "Drink a full glass of water on wake-up.",
      "Perform 10 bodyweight squats during a break.",
      "Take the stairs for one flight today.",
    ],
  },
  Learning: {
    identity: "I am the person who closes the loop on what I start studying.",
    keystoneHabit: "Open your learning dashboard with a single click bookmark.",
    habitIdeas: [
      {
        title: "Prime the Session",
        description: "Write one question you want answered before you begin.",
      },
      {
        title: "Micro Teach",
        description: "Summarize the key idea in three sentences to a friend or doc.",
      },
      {
        title: "Archive the Win",
        description: "Log what concept you advanced and the next action to continue.",
      },
    ],
    pulseChecks: [
      "Did I open my materials within two minutes of the scheduled time?",
      "Can I explain what I just learned without notes?",
      "Did I capture the next step before ending?",
    ],
    accountability: "End each week by sending a 3-bullet learning recap.",
    reset: "Open notes, highlight one line, and write why it still matters.",
    weeklyFocus: [
      { title: "Define the Target", detail: "Pick one measurable concept to master." },
      { title: "Deep Work Anchor", detail: "Protect one uninterrupted block >45 minutes." },
      { title: "Publish Insight", detail: "Share a short reflection or thread each Friday." },
    ],
    quickWins: [
      "Skim the table of contents and star one chapter.",
      "Answer a single practice question.",
      "Watch a 5-minute explainer while taking handwritten notes.",
    ],
  },
  Career: {
    identity: "I am the professional who finishes the priorities I commit to.",
    keystoneHabit: "Clarify the single outcome for tomorrow before ending today.",
    habitIdeas: [
      {
        title: "90/20 Sprint",
        description: "Work 90 minutes on the highest leverage task, then 20-minute review.",
      },
      {
        title: "Block the Noise",
        description: "Schedule inbox processing twice daily instead of reactive checking.",
      },
      {
        title: "Forward Feedback",
        description: "Ask for micro feedback the moment you deliver work.",
      },
    ],
    pulseChecks: [
      "Did I move the lead domino task forward today?",
      "Did I communicate status before someone asked?",
      "Did I finish with a clean shutdown routine?",
    ],
    accountability: "Send a weekly scorecard with the top three outcomes delivered.",
    reset: "Perform a 10-minute brain dump, sort tasks by leverage, restart with clarity.",
    weeklyFocus: [
      { title: "Leverage Audit", detail: "List what tasks can be automated or delegated." },
      { title: "Relationship Touchpoint", detail: "Reach out to one strategic contact." },
      { title: "System Tune", detail: "Refine your project tracker or notes tool." },
    ],
    quickWins: [
      "Schedule tomorrow's deep work block now.",
      "Close an open loop by sending that overdue email.",
      "Document one process in a checklist.",
    ],
  },
  Restoration: {
    identity: "I am the person who protects recovery so I can show up energized.",
    keystoneHabit: "Create a shutdown ritual that signals the body to power down.",
    habitIdeas: [
      {
        title: "Digital Sunset",
        description: "Set screen limits 45 minutes before bed and stick to analog wind-down.",
      },
      {
        title: "Evening Reflection",
        description: "Write three wins and one lesson to release mental loops.",
      },
      {
        title: "Morning Light",
        description: "Step outside within 30 minutes of waking to anchor your circadian clock.",
      },
    ],
    pulseChecks: [
      "Did I get sunlight in the first 30 minutes of the day?",
      "Did I allow my mind to offload before bed?",
      "Do I feel at least 80% charged right now?",
    ],
    accountability: "Sleep score check-in with a friend or wearable dashboard screenshot.",
    reset: "Box breathing for 3 minutes followed by a short walk.",
    weeklyFocus: [
      { title: "Stress Audit", detail: "List drains and add one restorative micro-habit." },
      { title: "Night Guardrails", detail: "Set alarms for wind-down and bedtime." },
      { title: "Recovery Adventure", detail: "Plan one slow, restorative outing." },
    ],
    quickWins: [
      "Drink water before your first coffee.",
      "Stretch your chest and hip flexors for 90 seconds.",
      "Take a mindful pause between meetings.",
    ],
  },
};

const ENERGY_WINDOWS = {
  Morning: { start: "06:30", vibe: "high focus", anchor: "after waking" },
  Midday: { start: "12:30", vibe: "steady execution", anchor: "right after lunch" },
  Evening: { start: "19:00", vibe: "reflective", anchor: "after arriving home" },
};

const buildRoutine = (
  area: DisciplineArea,
  minutes: number,
  energy: keyof typeof ENERGY_WINDOWS,
): RoutineBlock[] => {
  const warmup = Math.max(5, Math.round(minutes * 0.15));
  const deepWork = Math.max(15, minutes - warmup - 5);
  const cooldown = Math.max(5, minutes - warmup - deepWork);

  const areaSpecific = {
    Fitness: {
      warmupDetail: "Mobility + activation to prepare joints and mindset.",
      deepWorkDetail: "Main set at planned intensity; log weight or reps.",
      cooldownDetail: "Walk and stretch while logging the session.",
    },
    Learning: {
      warmupDetail: "Review yesterday's notes and set a single learning question.",
      deepWorkDetail: "Focused study or practice with distractions blocked.",
      cooldownDetail: "Summarize insights and highlight the next problem.",
    },
    Career: {
      warmupDetail: "Clarify success criteria and clear workspace distractions.",
      deepWorkDetail: "Advance the leverage task in uninterrupted flow.",
      cooldownDetail: "Send update or capture next steps in your system.",
    },
    Restoration: {
      warmupDetail: "Breathwork or gentle movement to transition away from work.",
      deepWorkDetail: "Practice the restorative habit with full presence.",
      cooldownDetail: "Log how you feel and prep for the next day.",
    },
  };

  const energyCue = {
    Morning: {
      warmup: "Pair with natural light and hydration to clear sleep inertia.",
      deep: "Lean on fresh willpower to tackle the hardest step first.",
      cooldown: "Set up the environment for an energetic day.",
    },
    Midday: {
      warmup: "Reset posture and breathe deeply before diving back in.",
      deep: "Guard this slot from meetings to keep momentum alive.",
      cooldown: "Refuel and walk before moving to afternoon tasks.",
    },
    Evening: {
      warmup: "Transition away from work with slow breathing or journaling.",
      deep: "Keep lights warm and pace intentional to avoid overstimulation.",
      cooldown: "Close the loop and prep for tomorrow before powering down.",
    },
  };

  return [
    {
      label: "Warm-up Intent",
      detail: `${areaSpecific[area].warmupDetail} ${energyCue[energy].warmup}`,
      duration: warmup,
    },
    {
      label: "Deep Focus Block",
      detail: `${areaSpecific[area].deepWorkDetail} ${energyCue[energy].deep}`,
      duration: deepWork,
    },
    {
      label: "Cooldown Capture",
      detail: `${areaSpecific[area].cooldownDetail} ${energyCue[energy].cooldown}`,
      duration: cooldown,
    },
  ];
};

const SectionCard = ({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) => (
  <section className="space-y-4 rounded-3xl border border-white/10 bg-white/70 p-6 shadow-lg shadow-black/5 backdrop-blur dark:bg-zinc-900/60">
    <header className="flex items-center gap-3 text-zinc-900 dark:text-zinc-100">
      <span className="inline-flex items-center justify-center rounded-2xl bg-indigo-500/10 p-2 text-indigo-500">
        {icon}
      </span>
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
    </header>
    <div className="space-y-4 text-sm text-zinc-700 dark:text-zinc-300">{children}</div>
  </section>
);

const DisciplineTracker = ({
  dailyActions,
  streakGoal,
}: {
  dailyActions: string[];
  streakGoal: number;
}) => {
  const [completed, setCompleted] = useState<Record<string, boolean>>({});

  const score = useMemo(() => {
    const completedCount = dailyActions.reduce(
      (count, action) => count + (completed[action] ? 1 : 0),
      0,
    );
    if (dailyActions.length === 0) return 0;
    const completion = completedCount / dailyActions.length;
    const goalBoost = Math.min(1, streakGoal / 30);
    return Math.round((0.75 * completion + 0.25 * goalBoost) * 100);
  }, [completed, dailyActions, streakGoal]);

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="text-sm font-semibold text-zinc-600 dark:text-zinc-300">
            Discipline Score
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-semibold text-indigo-600 dark:text-indigo-300">
              {score}
            </span>
            <span className="text-sm text-zinc-500 dark:text-zinc-400">out of 100</span>
          </div>
        </div>
        <div className="rounded-full border border-indigo-200/60 bg-indigo-50/50 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:border-indigo-900/50 dark:bg-indigo-950/40 dark:text-indigo-300">
          Streak target: {streakGoal} days
        </div>
      </div>
      <ul className="space-y-2">
        {dailyActions.map((action) => (
          <li key={action}>
            <button
              onClick={() =>
                setCompleted((prev) => ({
                  ...prev,
                  [action]: !prev[action],
                }))
              }
              className={`flex w-full items-start gap-3 rounded-2xl border p-3 text-left transition ${
                completed[action]
                  ? "border-emerald-300 bg-emerald-50/80 text-emerald-800 shadow-inner dark:border-emerald-800 dark:bg-emerald-900/80 dark:text-emerald-100"
                  : "border-zinc-200/80 bg-white/70 hover:border-indigo-200 hover:bg-indigo-50/80 dark:border-zinc-700/60 dark:bg-zinc-900/60 dark:hover:border-indigo-800 dark:hover:bg-indigo-950/50"
              }`}
            >
              <div
                className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                  completed[action]
                    ? "border-transparent bg-emerald-500 text-white"
                    : "border-zinc-300"
                }`}
              >
                {completed[action] && <CheckCircle2 className="h-4 w-4" />}
              </div>
              <span className="text-sm leading-relaxed">{action}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="rounded-2xl border border-amber-200/70 bg-amber-50/70 p-4 text-sm leading-relaxed text-amber-900 shadow-sm dark:border-amber-900/40 dark:bg-amber-950/40 dark:text-amber-100">
        If the score dips, shrink the goal to the smallest actionable version and keep the streak
        alive. Discipline is the compound interest of consistent micro wins.
      </div>
    </>
  );
};

export default function Home() {
  const [area, setArea] = useState<DisciplineArea>("Fitness");
  const [minutes, setMinutes] = useState(45);
  const [motivation, setMotivation] = useState("Feel sharper and consistent every day.");
  const [obstacle, setObstacle] = useState("I lose momentum when my schedule gets busy.");
  const [energy, setEnergy] = useState<keyof typeof ENERGY_WINDOWS>("Morning");
  const [streakGoal, setStreakGoal] = useState(21);
  const [anchor, setAnchor] = useState("Right after my first cup of water.");

  const blueprint = useMemo(() => AREA_BLUEPRINTS[area], [area]);
  const routine = useMemo(() => buildRoutine(area, minutes, energy), [area, minutes, energy]);

  const dailyActions = useMemo(
    () =>
      [
        `Honor the keystone habit: ${blueprint.keystoneHabit}`,
        `Run today's focused routine (${minutes} minutes).`,
        `Capture a quick pulse check.`,
      ].concat(blueprint.pulseChecks),
    [blueprint, minutes],
  );

  const trackerKey = useMemo(
    () => `${area}-${minutes}-${energy}-${streakGoal}-${motivation}-${obstacle}-${anchor}`,
    [anchor, area, energy, minutes, motivation, obstacle, streakGoal],
  );

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-indigo-100 via-white to-sky-100 px-6 py-16 text-zinc-900 dark:from-slate-900 dark:via-slate-950 dark:to-indigo-950 dark:text-zinc-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-12">
        <header className="space-y-6 text-center md:text-left">
          <span className="inline-block rounded-full bg-indigo-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-300">
            Discipline Design Studio
          </span>
          <h1 className="text-4xl font-semibold leading-tight md:text-5xl">
            Craft a discipline system that keeps working when motivation fades.
          </h1>
          <p className="text-base text-zinc-600 dark:text-zinc-300 md:text-lg">
            Build an identity-backed routine, stress-test it against your reality, and
            leave with concrete actions you can execute today.
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-[360px,1fr]">
          <div className="space-y-6">
            <SectionCard title="Anchor Your Identity" icon={<BrainCircuit className="h-5 w-5" />}>
              <div className="flex flex-wrap gap-2">
                {Object.keys(AREA_BLUEPRINTS).map((key) => (
                  <button
                    key={key}
                    onClick={() => setArea(key as DisciplineArea)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                      area === key
                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                        : "bg-white/60 text-zinc-700 hover:bg-white dark:bg-zinc-800/60 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    }`}
                  >
                    {key}
                  </button>
                ))}
              </div>
              <p className="rounded-2xl bg-white/80 p-4 text-sm leading-relaxed shadow-sm dark:bg-zinc-800/60">
                {blueprint.identity}
              </p>
            </SectionCard>

            <SectionCard title="Personalize the Inputs" icon={<Target className="h-5 w-5" />}>
              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Why this matters
                </span>
                <textarea
                  value={motivation}
                  onChange={(event) => setMotivation(event.target.value)}
                  rows={3}
                  className="w-full rounded-2xl border border-zinc-200 bg-white/80 p-3 text-sm text-zinc-800 shadow-inner focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-100"
                />
              </label>
              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Biggest friction
                </span>
                <textarea
                  value={obstacle}
                  onChange={(event) => setObstacle(event.target.value)}
                  rows={2}
                  className="w-full rounded-2xl border border-zinc-200 bg-white/80 p-3 text-sm text-zinc-800 shadow-inner focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-100"
                />
              </label>
              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Daily investment (minutes)
                </span>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={20}
                    max={120}
                    step={5}
                    value={minutes}
                    onChange={(event) => setMinutes(Number(event.target.value))}
                    className="w-full accent-indigo-500"
                  />
                  <span className="w-12 text-right text-sm font-semibold text-indigo-600 dark:text-indigo-300">
                    {minutes}
                  </span>
                </div>
              </label>
              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Energy window
                </span>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(ENERGY_WINDOWS).map(([key, value]) => (
                    <button
                      key={key}
                      onClick={() => setEnergy(key as keyof typeof ENERGY_WINDOWS)}
                      className={`rounded-2xl px-4 py-2 text-sm transition ${
                        energy === key
                          ? "bg-sky-500 text-white shadow"
                          : "bg-white/60 text-zinc-700 hover:bg-white dark:bg-zinc-800/60 dark:text-zinc-200"
                      }`}
                    >
                      <div className="font-semibold">{key}</div>
                      <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                        {value.vibe}
                      </div>
                    </button>
                  ))}
                </div>
              </label>
              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Anchor moment
                </span>
                <input
                  value={anchor}
                  onChange={(event) => setAnchor(event.target.value)}
                  className="w-full rounded-2xl border border-zinc-200 bg-white/80 p-3 text-sm text-zinc-800 shadow-inner focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-100"
                />
              </label>
              <label className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
                  Streak commitment (days)
                </span>
                <input
                  type="number"
                  value={streakGoal}
                  onChange={(event) => setStreakGoal(Math.max(5, Number(event.target.value)))}
                  className="w-full rounded-2xl border border-zinc-200 bg-white/80 p-3 text-sm text-zinc-800 shadow-inner focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-900/70 dark:text-zinc-100"
                />
              </label>
            </SectionCard>
          </div>

          <div className="grid gap-6">
            <SectionCard title="Your Discipline Blueprint" icon={<Sparkles className="h-5 w-5" />}>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 shadow-sm dark:border-indigo-900/50 dark:bg-indigo-950/40">
                  <h3 className="text-sm font-semibold text-indigo-600 dark:text-indigo-300">
                    Keystone Habit
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-200">
                    {blueprint.keystoneHabit}
                  </p>
                </div>
                <div className="rounded-2xl border border-sky-100 bg-sky-50/60 p-4 shadow-sm dark:border-sky-900/50 dark:bg-sky-900/40">
                  <h3 className="text-sm font-semibold text-sky-600 dark:text-sky-300">
                    Anchor Moment
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-200">
                    {anchor} ({ENERGY_WINDOWS[energy].anchor})
                  </p>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                {blueprint.habitIdeas.map((habit) => (
                  <div
                    key={habit.title}
                    className="rounded-2xl border border-zinc-200/60 bg-white/70 p-4 shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900/60"
                  >
                    <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {habit.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                      {habit.description}
                    </p>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 text-sm leading-relaxed text-emerald-800 shadow-sm dark:border-emerald-900/40 dark:bg-emerald-900/40 dark:text-emerald-200">
                <strong className="font-semibold">Motivation Hook:</strong> {motivation}
              </div>
              <div className="rounded-2xl border border-rose-100 bg-rose-50/60 p-4 text-sm leading-relaxed text-rose-700 shadow-sm dark:border-rose-900/40 dark:bg-rose-950/40 dark:text-rose-200">
                <strong className="font-semibold">Friction Plan:</strong> {obstacle}
              </div>
            </SectionCard>

            <SectionCard title="Execute the Daily Loop" icon={<CalendarClock className="h-5 w-5" />}>
              <div className="rounded-3xl border border-zinc-200/60 bg-white/80 p-4 shadow-inner dark:border-zinc-700/60 dark:bg-zinc-900/60">
                <h3 className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                  {minutes}-Minute Discipline Circuit
                </h3>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                  Start at {ENERGY_WINDOWS[energy].start} for {ENERGY_WINDOWS[energy].vibe} energy.
                </p>
                <ul className="mt-4 space-y-3">
                  {routine.map((block) => (
                    <li key={block.label} className="flex items-start gap-3 rounded-2xl bg-zinc-50/80 p-3 dark:bg-zinc-800/60">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-xs font-semibold text-indigo-600 dark:text-indigo-300">
                        {block.duration}m
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
                          {block.label}
                        </p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-300">{block.detail}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 text-sm leading-relaxed text-indigo-700 dark:border-indigo-900/50 dark:bg-indigo-950/40 dark:text-indigo-200">
                  <strong>Pulse Checks:</strong>
                  <ul className="mt-2 space-y-1">
                    {blueprint.pulseChecks.map((check) => (
                      <li key={check} className="flex items-start gap-2">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                        <span>{check}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-sm leading-relaxed text-slate-700 dark:border-slate-800/70 dark:bg-slate-900/60 dark:text-slate-200">
                  <strong>Accountability Move:</strong>
                  <p className="mt-2">{blueprint.accountability}</p>
                  <strong className="mt-4 block">Reset Ritual:</strong>
                  <p className="mt-1">{blueprint.reset}</p>
                </div>
              </div>
            </SectionCard>

            <SectionCard title="Track Micro-Wins" icon={<CheckCircle2 className="h-5 w-5" />}>
              <DisciplineTracker key={trackerKey} dailyActions={dailyActions} streakGoal={streakGoal} />
            </SectionCard>

            <SectionCard title="Weekly Calibration" icon={<ListTodo className="h-5 w-5" />}>
              <div className="grid gap-3 md:grid-cols-3">
                {blueprint.weeklyFocus.map((focus) => (
                  <div
                    key={focus.title}
                    className="rounded-2xl border border-zinc-200/70 bg-white/70 p-4 shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900/60"
                  >
                    <h4 className="text-sm font-semibold text-indigo-600 dark:text-indigo-300">
                      {focus.title}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                      {focus.detail}
                    </p>
                  </div>
                ))}
              </div>
              <div className="rounded-2xl border border-purple-200/60 bg-purple-50/70 p-4 text-sm leading-relaxed text-purple-800 shadow-sm dark:border-purple-900/40 dark:bg-purple-950/30 dark:text-purple-200">
                <strong>Weekly Retro Prompt:</strong> What moved the needle this week, what friction
                showed up, and what system tweak keeps the momentum rolling?
              </div>
            </SectionCard>

            <SectionCard title="Momentum Boosters" icon={<Flame className="h-5 w-5" />}>
              <ul className="grid gap-3 md:grid-cols-3">
                {blueprint.quickWins.map((win) => (
                  <li
                    key={win}
                    className="rounded-2xl border border-emerald-100/70 bg-emerald-50/70 p-4 text-sm leading-relaxed text-emerald-800 shadow-sm dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200"
                  >
                    {win}
                  </li>
                ))}
              </ul>
              <div className="rounded-2xl border border-zinc-200/70 bg-white/70 p-4 text-sm leading-relaxed text-zinc-700 shadow-sm dark:border-zinc-700/60 dark:bg-zinc-900/60 dark:text-zinc-200">
                When motivation fades, run a momentum booster, re-open your habit tracker, and take
                the very next visible step. No heroics—just consistent reps.
              </div>
            </SectionCard>
          </div>
        </div>
      </div>
    </div>
  );
}
