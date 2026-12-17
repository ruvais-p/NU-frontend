import { useRef, useState } from "react";
import {
  CarFront,
  ContactRound,
  Gavel,
  LayoutDashboard,
  LogOut,
  Menu,
  MessagesSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  UserRound,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import type { Account } from "./Directory";
import styles from "../../styles/admin.module.css";

type Link = [string, string, LucideIcon];
const workspace: Link[] = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["inventory", "Inventory", CarFront],
];
const sales: Link[] = [
  ["leads", "Leads", ContactRound],
  ["bids", "Bidding", Gavel],
  ["enquiries", "Enquiries", MessagesSquare],
];
const management: Link[] = [
  ["directory", "Team & branches", UsersRound],
  ["settings", "Settings", Settings],
];

export function StaffNavigation({
  user,
  mode,
  busy,
  onNavigate,
}: {
  user: Account;
  mode: string;
  busy: boolean;
  onNavigate: (section: string) => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const can = ([section]: Link) => user.permissions.includes(section);
  const queues = sales.filter(can);
  const pages = workspace.filter((link) =>
    link[0] === "dashboard"
      ? queues.length > 0 || user.permissions.includes("inventory")
      : can(link),
  );
  const current = mode === "edit" ? "inventory" : mode;

  function link([section, label, Icon]: Link) {
    return (
      <button
        type="button"
        key={section}
        title={label}
        aria-label={label}
        disabled={busy}
        aria-current={section === current ? "page" : undefined}
        onClick={() => {
          if (open) {
            setOpen(false);
            menu.current?.focus();
          }
          onNavigate(section);
        }}
      >
        <Icon aria-hidden="true" />
        <span>{label}</span>
      </button>
    );
  }
  function group(label: string, links: Link[]) {
    return (
      links.length > 0 && (
        <div className={styles.navGroup} role="group" aria-label={label}>
          <small>{label}</small>
          {links.map(link)}
        </div>
      )
    );
  }

  return (
    <header
      className={styles.staffHeader}
      data-collapsed={collapsed}
      data-open={open}
      onKeyDown={(event) => {
        if (open && event.key === "Escape") {
          setOpen(false);
          menu.current?.focus();
        }
      }}
    >
      <div className={styles.brand}>
        <img src="/assets/images/nu-by-nippon.webp" alt="NU by Nippon" />
        <button
          type="button"
          className={styles.collapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        </button>
        <button
          type="button"
          className={styles.menu}
          ref={menu}
          aria-expanded={open}
          aria-controls="staff-navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />} {open ? "Close" : "Menu"}
        </button>
      </div>
      <nav id="staff-navigation" aria-label="Administration">
        {group("Workspace", pages)}
        {group("Sales", queues)}
        {user.admin && group("Administration", management)}
        <div className={styles.profile}>
          <div
            className={styles.identity}
            title={user.name + " · " + user.role}
          >
            <span aria-hidden="true">
              {user.name
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((word) => word[0])
                .join("")
                .toUpperCase()}
            </span>
            <div>
              {user.name}
              <small>{user.role}</small>
            </div>
          </div>
          {link(["credentials", "Account", UserRound])}
          {link(["logout", "Sign out", LogOut])}
        </div>
      </nav>
    </header>
  );
}
