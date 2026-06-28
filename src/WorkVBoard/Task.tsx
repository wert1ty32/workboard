import React, { useState, useCallback } from "react";
import "./CalendarBoard.css";

// ── Types ─────────────────────────────────────────────────

type TaskType = "story" | "bug" | "task" | "epic" | "subtask";
type TaskStatus = "TO DO" | "IN PROGRESS" | "REVIEW" | "DONE";
type FilterType = "all" | "me" | TaskType;
type ViewType = "board" | "calendar" | "list";

interface Task {
    id: number;
    key: string;
    title: string;
    type: TaskType;
    status: TaskStatus;
    priority: string;
    assignee: string;
    start: string; // YYYY-MM-DD
    due: string;   // YYYY-MM-DD
    desc: string;
}

// ── Constants ─────────────────────────────────────────────

const MONTHS_UK = [
    "Січень","Лютий","Березень","Квітень","Травень","Червень",
    "Липень","Серпень","Вересень","Жовтень","Листопад","Грудень",
];

const DAYS_UK = ["Нд","Пн","Вт","Ср","Чт","Пт","Сб"];

const TYPE_LABELS: Record<TaskType, string> = {
    story: "Сторі",
    bug: "Баг",
    task: "Завдання",
    epic: "Епік",
    subtask: "Підзавдання",
};

const TYPE_ICONS: Record<TaskType, string> = {
    story: "ti-bookmark",
    bug: "ti-bug",
    task: "ti-check",
    epic: "ti-bolt",
    subtask: "ti-git-branch",
};

const STATUS_COLORS: Record<TaskStatus, string> = {
    "TO DO": "#8b949e",
    "IN PROGRESS": "#388bfd",
    REVIEW: "#d29922",
    DONE: "#3fb950",
};

const INITIAL_TASKS: Task[] = [
    { id: 1,  key: "WEB-1",  title: "Авторизація через OAuth 2.0",     type: "story",   status: "DONE",        priority: "🟠 Високий",   assignee: "ОП — Ольга Петренко",  start: "2025-06-02", due: "2025-06-10", desc: "Реалізувати вхід через Google та GitHub. Зберігати refresh token у httpOnly cookie." },
    { id: 2,  key: "WEB-2",  title: "Дашборд аналітики",               type: "story",   status: "IN PROGRESS", priority: "🟠 Високий",   assignee: "ДК — Дмитро Коваль",   start: "2025-06-09", due: "2025-06-20", desc: "Графіки конверсії, DAU/MAU, витрат по кампаніях. Бібліотека — Recharts." },
    { id: 3,  key: "WEB-3",  title: "Платіжний модуль (Stripe)",        type: "epic",    status: "IN PROGRESS", priority: "🔴 Критичний", assignee: "ЛМ — Леся Мороз",      start: "2025-06-12", due: "2025-06-28", desc: "Підключення Stripe Checkout. Обробка вебхуків, повернення коштів." },
    { id: 4,  key: "WEB-4",  title: "Баг: 500 при скиданні пароля",    type: "bug",     status: "TO DO",       priority: "🔴 Критичний", assignee: "СЩ — Сергій Щербак",   start: "2025-06-17", due: "2025-06-19", desc: "Endpoint /api/auth/reset-password повертає 500 при спробі для неіснуючого email." },
    { id: 5,  key: "WEB-5",  title: "Сповіщення по email",              type: "task",    status: "TO DO",       priority: "🟡 Середній",  assignee: "ОП — Ольга Петренко",  start: "2025-06-19", due: "2025-06-24", desc: "Шаблони Handlebars, провайдер SendGrid. Типи: welcome, invoice, alert." },
    { id: 6,  key: "WEB-6",  title: "Мобільна адаптація UI",            type: "task",    status: "REVIEW",      priority: "🟡 Середній",  assignee: "ДК — Дмитро Коваль",   start: "2025-06-20", due: "2025-06-27", desc: "Responsive breakpoints: 320px, 768px, 1024px. Критичні сторінки: login, dashboard." },
    { id: 7,  key: "WEB-7",  title: "Unit тести авторизації",           type: "subtask", status: "IN PROGRESS", priority: "🟢 Низький",   assignee: "ЛМ — Леся Мороз",      start: "2025-06-21", due: "2025-06-23", desc: "Jest + Testing Library. Покриття: auth slice, login form, session middleware." },
    { id: 8,  key: "WEB-8",  title: "Документація API (Swagger)",       type: "task",    status: "TO DO",       priority: "🟢 Низький",   assignee: "СЩ — Сергій Щербак",   start: "2025-06-23", due: "2025-06-30", desc: "Анотації OpenAPI 3.0 для всіх endpoints. Автогенерація з JsDoc." },
    { id: 9,  key: "WEB-9",  title: "Система ролей (RBAC)",             type: "story",   status: "TO DO",       priority: "🟠 Високий",   assignee: "ОП — Ольга Петренко",  start: "2025-06-25", due: "2025-07-02", desc: "Ролі: Admin, Manager, Viewer. Middleware для перевірки прав." },
    { id: 10, key: "WEB-10", title: "Баг: флікер при завантаженні",    type: "bug",     status: "REVIEW",      priority: "🟡 Середній",  assignee: "ДК — Дмитро Коваль",   start: "2025-06-26", due: "2025-06-28", desc: "FOUC на сторінці /dashboard. Причина — незавантажені стилі до React hydration." },
    { id: 11, key: "WEB-11", title: "Інтеграція з Slack",               type: "task",    status: "TO DO",       priority: "🟡 Середній",  assignee: "ЛМ — Леся Мороз",      start: "2025-06-28", due: "2025-07-05", desc: "Вебхук для нотифікацій у Slack канал. Повідомлення про деплой, помилки." },
    { id: 12, key: "WEB-12", title: "Перформанс аудит",                 type: "task",    status: "TO DO",       priority: "🟢 Низький",   assignee: "СЩ — Сергій Щербак",   start: "2025-07-01", due: "2025-07-04", desc: "Lighthouse audit, Web Vitals. Ціль: LCP < 2.5s, CLS < 0.1." },
];

// ── Helpers ───────────────────────────────────────────────

function fmtDate(y: number, m: number, d: number): string {
    return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function todayStr(): string {
    const n = new Date();
    return fmtDate(n.getFullYear(), n.getMonth(), n.getDate());
}

let keyCounter = 100;

// ── Sub-components ────────────────────────────────────────

interface TaskCardProps {
    task: Task;
    onClick: (id: number) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onClick }) => (
    <div
        className={`task-card type-${task.type}`}
        onClick={() => onClick(task.id)}
        title={`${task.key}: ${task.title}`}
    >
        <i className={`ti ${TYPE_ICONS[task.type]} issue-icon`} aria-hidden="true" />
        <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{task.title}</span>
    </div>
);

// ── CalCell ───────────────────────────────────────────────

interface CalCellProps {
    dateStr: string;
    dayNum: number;
    isOther: boolean;
    isToday: boolean;
    isWeekend: boolean;
    tasks: Task[];
    onTaskClick: (id: number) => void;
    onAddClick: (date: string) => void;
}

const MAX_VISIBLE = 3;

const CalCell: React.FC<CalCellProps> = ({
                                             dateStr, dayNum, isOther, isToday, isWeekend, tasks, onTaskClick, onAddClick,
                                         }) => {
    const visible = tasks.slice(0, MAX_VISIBLE);
    const extra = tasks.length - MAX_VISIBLE;

    const classes = [
        "cal-cell",
        isOther ? "other-month" : "",
        isToday ? "today" : "",
        isWeekend && !isOther ? "weekend" : "",
    ].filter(Boolean).join(" ");

    return (
        <div className={classes}>
            <div className="day-num">{dayNum}</div>
            {visible.map((t) => (
                <TaskCard key={t.id} task={t} onClick={onTaskClick} />
            ))}
            {extra > 0 && (
                <div className="more-tasks">+{extra} більше</div>
            )}
            <button
                className="add-task-btn"
                onClick={() => onAddClick(dateStr)}
                title="Додати завдання"
            >
                <i className="ti ti-plus" aria-hidden="true" />
            </button>
        </div>
    );
};

// ── Detail Modal ──────────────────────────────────────────

interface DetailModalProps {
    task: Task | null;
    onClose: () => void;
}

const DetailModal: React.FC<DetailModalProps> = ({ task, onClose }) => {
    const isOpen = task !== null;

    return (
        <div
            className={`modal-overlay${isOpen ? " open" : ""}`}
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            {task && (
                <div className="modal">
                    <div className="modal-header">
                        <div>
                            <div className="issue-key">{task.key}</div>
                            <div className="modal-title">{task.title}</div>
                        </div>
                        <button className="modal-close" onClick={onClose}>
                            <i className="ti ti-x" />
                        </button>
                    </div>
                    <div className="modal-body">
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                            <div>
                                <div className="field-label">Тип</div>
                                <div style={{ fontSize: 13, padding: "4px 0" }}>
                                    <i className={`ti ${TYPE_ICONS[task.type]}`} style={{ marginRight: 5, opacity: 0.7 }} />
                                    {TYPE_LABELS[task.type]}
                                </div>
                            </div>
                            <div>
                                <div className="field-label">Статус</div>
                                <div style={{ padding: "4px 0" }}>
                  <span
                      className="status-badge"
                      style={{
                          background: `${STATUS_COLORS[task.status]}22`,
                          color: STATUS_COLORS[task.status],
                      }}
                  >
                    {task.status}
                  </span>
                                </div>
                            </div>
                            <div>
                                <div className="field-label">Виконавець</div>
                                <div style={{ fontSize: 13, padding: "4px 0" }}>{task.assignee}</div>
                            </div>
                            <div>
                                <div className="field-label">Пріоритет</div>
                                <div style={{ fontSize: 13, padding: "4px 0" }}>{task.priority}</div>
                            </div>
                            <div>
                                <div className="field-label">Дата початку</div>
                                <div style={{ fontSize: 13, padding: "4px 0" }}>{task.start}</div>
                            </div>
                            <div>
                                <div className="field-label">Дедлайн</div>
                                <div style={{ fontSize: 13, padding: "4px 0" }}>{task.due}</div>
                            </div>
                        </div>
                        <div>
                            <div className="field-label">Опис</div>
                            <div
                                style={{
                                    fontSize: 13,
                                    color: "var(--text-2)",
                                    lineHeight: 1.6,
                                    padding: "6px 8px",
                                    background: "var(--bg-input)",
                                    borderRadius: "var(--radius)",
                                    border: "1px solid var(--border)",
                                }}
                            >
                                {task.desc}
                            </div>
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button className="btn" onClick={onClose}>Закрити</button>
                        <button className="btn btn-primary">
                            <i className="ti ti-edit" aria-hidden="true" /> Редагувати
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

// ── Create Modal ──────────────────────────────────────────

interface CreateModalProps {
    open: boolean;
    presetDate: string;
    onClose: () => void;
    onCreate: (task: Task) => void;
}

const EMPTY_FORM = {
    title: "",
    type: "task" as TaskType,
    status: "TO DO" as TaskStatus,
    priority: "🟡 Середній",
    assignee: "ОП — Ольга Петренко",
    start: "",
    due: "",
    desc: "",
};

const CreateModal: React.FC<CreateModalProps> = ({ open, presetDate, onClose, onCreate }) => {
    const [form, setForm] = useState({ ...EMPTY_FORM });
    const [titleError, setTitleError] = useState(false);

    // Sync preset date when modal opens
    React.useEffect(() => {
        if (open) {
            setForm({ ...EMPTY_FORM, start: presetDate, due: presetDate });
            setTitleError(false);
        }
    }, [open, presetDate]);

    const set = (k: keyof typeof EMPTY_FORM, v: string) =>
        setForm((prev) => ({ ...prev, [k]: v }));

    const handleCreate = () => {
        if (!form.title.trim()) { setTitleError(true); return; }
        keyCounter++;
        onCreate({
            id: Date.now(),
            key: `WEB-${keyCounter}`,
            title: form.title.trim(),
            type: form.type,
            status: form.status,
            priority: form.priority,
            assignee: form.assignee,
            start: form.start || presetDate || "2025-06-01",
            due: form.due || presetDate || "2025-06-30",
            desc: form.desc || "Без опису.",
        });
        onClose();
    };

    return (
        <div
            className={`modal-overlay${open ? " open" : ""}`}
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <div className="modal">
                <div className="modal-header">
                    <div className="modal-title">Нове завдання</div>
                    <button className="modal-close" onClick={onClose}>
                        <i className="ti ti-x" />
                    </button>
                </div>
                <div className="modal-body">
                    <div>
                        <div className="field-label">Назва</div>
                        <input
                            className={`field-input${titleError ? " error" : ""}`}
                            value={form.title}
                            onChange={(e) => { setTitleError(false); set("title", e.target.value); }}
                            placeholder="Назва завдання..."
                            autoFocus
                        />
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                        <div>
                            <div className="field-label">Тип</div>
                            <select className="field-select" value={form.type} onChange={(e) => set("type", e.target.value)}>
                                <option value="story">Сторі</option>
                                <option value="task">Завдання</option>
                                <option value="bug">Баг</option>
                                <option value="epic">Епік</option>
                                <option value="subtask">Підзавдання</option>
                            </select>
                        </div>
                        <div>
                            <div className="field-label">Пріоритет</div>
                            <select className="field-select" value={form.priority} onChange={(e) => set("priority", e.target.value)}>
                                <option>🔴 Критичний</option>
                                <option>🟠 Високий</option>
                                <option>🟡 Середній</option>
                                <option>🟢 Низький</option>
                            </select>
                        </div>
                        <div>
                            <div className="field-label">Виконавець</div>
                            <select className="field-select" value={form.assignee} onChange={(e) => set("assignee", e.target.value)}>
                                <option>ОП — Ольга Петренко</option>
                                <option>ДК — Дмитро Коваль</option>
                                <option>ЛМ — Леся Мороз</option>
                                <option>СЩ — Сергій Щербак</option>
                            </select>
                        </div>
                        <div>
                            <div className="field-label">Статус</div>
                            <select className="field-select" value={form.status} onChange={(e) => set("status", e.target.value as TaskStatus)}>
                                <option value="TO DO">To Do</option>
                                <option value="IN PROGRESS">In Progress</option>
                                <option value="REVIEW">Review</option>
                                <option value="DONE">Done</option>
                            </select>
                        </div>
                        <div>
                            <div className="field-label">Дата початку</div>
                            <input className="field-input" type="date" value={form.start} onChange={(e) => set("start", e.target.value)} />
                        </div>
                        <div>
                            <div className="field-label">Дедлайн</div>
                            <input className="field-input" type="date" value={form.due} onChange={(e) => set("due", e.target.value)} />
                        </div>
                    </div>
                    <div>
                        <div className="field-label">Опис</div>
                        <textarea
                            className="field-input"
                            rows={3}
                            placeholder="Опишіть завдання..."
                            style={{ resize: "vertical" }}
                            value={form.desc}
                            onChange={(e) => set("desc", e.target.value)}
                        />
                    </div>
                </div>
                <div className="modal-footer">
                    <button className="btn" onClick={onClose}>Скасувати</button>
                    <button className="btn btn-primary" onClick={handleCreate}>
                        <i className="ti ti-plus" aria-hidden="true" /> Створити
                    </button>
                </div>
            </div>
        </div>
    );
};

// ── Main Component ────────────────────────────────────────

const CalendarBoard: React.FC = () => {
    const now = new Date();
    const [year, setYear] = useState(now.getFullYear());
    const [month, setMonth] = useState(now.getMonth());
    const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
    const [activeFilter, setActiveFilter] = useState<FilterType>("all");
    const [activeView, setActiveView] = useState<ViewType>("calendar");
    const [detailTask, setDetailTask] = useState<Task | null>(null);
    const [createOpen, setCreateOpen] = useState(false);
    const [presetDate, setPresetDate] = useState("");
    const [activeNavTab, setActiveNavTab] = useState("Дошка");

    // Month navigation
    const changeMonth = (delta: number) => {
        let m = month + delta;
        let y = year;
        if (m > 11) { m = 0; y++; }
        if (m < 0)  { m = 11; y--; }
        setMonth(m);
        setYear(y);
    };

    const goToday = () => { setYear(now.getFullYear()); setMonth(now.getMonth()); };

    // Task filtering
    const tasksForDate = useCallback((dateStr: string): Task[] =>
            tasks.filter((t) => {
                if (activeFilter !== "all" && activeFilter !== "me" && t.type !== activeFilter) return false;
                if (activeFilter === "me" && !t.assignee.startsWith("ОП")) return false;
                return dateStr >= t.start && dateStr <= t.due;
            }),
        [tasks, activeFilter]
    );

    // Calendar cells
    const buildCells = () => {
        const firstDay = new Date(year, month, 1).getDay();
        const startOffset = (firstDay + 6) % 7; // Monday-first
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrev = new Date(year, month, 0).getDate();
        const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
        const today = todayStr();

        return Array.from({ length: totalCells }, (_, i) => {
            let dayNum: number, m: number, y: number, isOther = false;
            const dayOfWeek = i % 7;
            if (i < startOffset) {
                dayNum = daysInPrev - startOffset + i + 1;
                m = month - 1; y = year;
                if (m < 0) { m = 11; y--; }
                isOther = true;
            } else if (i >= startOffset + daysInMonth) {
                dayNum = i - startOffset - daysInMonth + 1;
                m = month + 1; y = year;
                if (m > 11) { m = 0; y++; }
                isOther = true;
            } else {
                dayNum = i - startOffset + 1;
                m = month; y = year;
            }
            const dateStr = fmtDate(y, m, dayNum);
            return {
                dateStr,
                dayNum,
                isOther,
                isToday: dateStr === today,
                isWeekend: dayOfWeek === 0 || dayOfWeek === 6,
                tasks: tasksForDate(dateStr),
            };
        });
    };

    // Stats
    const done = tasks.filter((t) => t.status === "DONE").length;
    const inProg = tasks.filter((t) => t.status === "IN PROGRESS").length;
    const bugs = tasks.filter((t) => t.type === "bug").length;
    const pct = Math.round((done / tasks.length) * 100);

    const NAV_TABS = ["Проєкти", "Дошка", "Беклог", "Звіти"];
    const FILTERS: { label: string; value: FilterType; icon?: string; color?: string }[] = [
        { label: "Всі", value: "all" },
        { label: "Сторі", value: "story", icon: "ti-bookmark", color: "#7db8ff" },
        { label: "Баги", value: "bug", icon: "ti-bug", color: "#ff7b74" },
        { label: "Завдання", value: "task", icon: "ti-check", color: "#6bcf7f" },
        { label: "Епіки", value: "epic", icon: "ti-bolt", color: "#c2a6ff" },
    ];

    const cells = buildCells();

    return (
        <>
            {/* ── Navbar ── */}
            <nav className="nav">
                <a className="nav-logo" href="#">
                    <div className="logo-icon">T</div>
                    TaskFlow
                </a>
                <div className="nav-tabs">
                    {NAV_TABS.map((tab) => (
                        <button
                            key={tab}
                            className={`nav-tab${activeNavTab === tab ? " active" : ""}`}
                            onClick={() => setActiveNavTab(tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
                <div className="nav-right">
                    <button className="btn" style={{ borderColor: "var(--border)" }}>
                        <i className="ti ti-bell" aria-hidden="true" />
                    </button>
                    <div className="avatar" title="Ольга Петренко">ОП</div>
                </div>
            </nav>

            {/* ── Toolbar ── */}
            <div className="toolbar">
                <div className="toolbar-left">
                    <div>
                        <div className="sprint-name">Спринт 14 — Веб-платформа</div>
                        <div className="sprint-meta">19 черв — 2 лип · 14 днів</div>
                    </div>
                    <div className="sprint-progress" title={`${pct}% виконано`}>
                        <div className="sprint-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="filters">
                        {FILTERS.map((f) => (
                            <button
                                key={f.value}
                                className={`filter-chip${activeFilter === f.value ? " active" : ""}`}
                                onClick={() => setActiveFilter(f.value)}
                            >
                                {f.icon && (
                                    <i className={`ti ${f.icon}`} style={{ color: f.color, fontSize: 11 }} aria-hidden="true" />
                                )}
                                {f.label}
                            </button>
                        ))}
                        <div style={{ height: 16, width: 1, background: "var(--border)", margin: "0 2px" }} />
                        <button
                            className={`filter-chip${activeFilter === "me" ? " active" : ""}`}
                            onClick={() => setActiveFilter("me")}
                        >
                            <div
                                className="filter-avatar"
                                style={{ background: "var(--accent-bg)", color: "var(--accent)" }}
                            >
                                ОП
                            </div>
                            Мої
                        </button>
                    </div>
                </div>
                <div className="toolbar-right">
                    <div className="view-toggle">
                        {(["board", "calendar", "list"] as ViewType[]).map((v, idx) => {
                            const icons = ["ti-layout-columns", "ti-calendar", "ti-list"];
                            return (
                                <button
                                    key={v}
                                    className={`view-btn${activeView === v ? " active" : ""}`}
                                    onClick={() => setActiveView(v)}
                                >
                                    <i className={`ti ${icons[idx]}`} aria-hidden="true" />
                                </button>
                            );
                        })}
                    </div>
                    <button className="btn btn-primary" onClick={() => { setPresetDate(""); setCreateOpen(true); }}>
                        <i className="ti ti-plus" aria-hidden="true" /> Створити
                    </button>
                </div>
            </div>

            {/* ── Main ── */}
            <div className="main">
                {/* Stats bar */}
                <div className="stats-bar">
                    <div className="stat-item">
                        <span className="stat-num">{tasks.length}</span> завдань у спринті
                    </div>
                    <div className="stat-divider" />
                    <div className="stat-item">
                        <span className="stat-num" style={{ color: "var(--success)" }}>{done}</span> виконано
                        <div className="stat-bar">
                            <div className="stat-fill" style={{ width: `${pct}%`, background: "var(--success)" }} />
                        </div>
                        <span style={{ fontSize: 11, color: "var(--text-3)" }}>{pct}%</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-num" style={{ color: "var(--accent)" }}>{inProg}</span> в роботі
                    </div>
                    <div className="stat-item">
                        <span className="stat-num" style={{ color: "var(--danger)" }}>{bugs}</span> багів
                    </div>
                </div>

                {/* Month nav */}
                <div className="month-nav">
                    <button className="nav-arrow" onClick={() => changeMonth(-1)}>
                        <i className="ti ti-chevron-left" />
                    </button>
                    <div className="month-title">{MONTHS_UK[month]} {year}</div>
                    <button className="nav-arrow" onClick={() => changeMonth(1)}>
                        <i className="ti ti-chevron-right" />
                    </button>
                    <button className="btn" onClick={goToday}>Сьогодні</button>
                    <div style={{ flex: 1 }} />
                    <div className="legend">
                        {[
                            { color: "#388bfd", label: "Сторі" },
                            { color: "#f85149", label: "Баг" },
                            { color: "#3fb950", label: "Завдання" },
                            { color: "#a371f7", label: "Епік" },
                            { color: "#d29922", label: "Підзавдання" },
                        ].map((l) => (
                            <div key={l.label} className="legend-item">
                                <div className="legend-dot" style={{ background: l.color }} />
                                {l.label}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Calendar */}
                <div className="calendar">
                    {/* Header row */}
                    <div className="cal-header">
                        {DAYS_UK.map((d, i) => (
                            <div
                                key={d}
                                className={`cal-header-cell${i === 0 || i === 6 ? " weekend-label" : ""}`}
                            >
                                {d}
                            </div>
                        ))}
                    </div>
                    {/* Grid */}
                    <div className="cal-grid">
                        {cells.map((cell) => (
                            <CalCell
                                key={cell.dateStr}
                                {...cell}
                                onTaskClick={(id) => setDetailTask(tasks.find((t) => t.id === id) ?? null)}
                                onAddClick={(date) => { setPresetDate(date); setCreateOpen(true); }}
                            />
                        ))}
                    </div>
                </div>
            </div>

            {/* ── Modals ── */}
            <DetailModal task={detailTask} onClose={() => setDetailTask(null)} />
            <CreateModal
                open={createOpen}
                presetDate={presetDate}
                onClose={() => setCreateOpen(false)}
                onCreate={(task) => setTasks((prev) => [...prev, task])}
            />
        </>
    );
};

export default CalendarBoard;