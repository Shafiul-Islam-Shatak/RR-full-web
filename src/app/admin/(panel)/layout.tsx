import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { logoutAction } from "../actions";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false } };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <AdminShell logout={logoutAction}>{children}</AdminShell>;
}
