import { AppShell } from "@astryxdesign/core/AppShell"
import { SideNav, SideNavItem, SideNavSection } from "@astryxdesign/core/SideNav"
import { createFileRoute, Outlet, redirect, useLocation } from "@tanstack/react-router"
import { Activity, CreditCard, Folder, Layers, LayoutDashboard, type LucideIcon } from "lucide-react"
import { authClient } from "#/lib/auth.ts"

export const Route = createFileRoute("/_app")({
  component: RouteComponent,
  beforeLoad: async ({ context }) => {
    const session = await context.queryClient.query({
      queryKey: ["session"],
      queryFn: async () => {
        const session = await authClient.getSession()
        return session
      },
      staleTime: 1000 * 60 * 5,
    })

    if (!session.data) {
      throw redirect({
        to: "/login",
      })
    }
    return {
      session: session.data.session,
    }
  },
})

type SideNavItem = {
  title: string
  icon: LucideIcon
  href: string
  subItems?: SideNavItem[] | undefined
}

type SideNavGroup = {
  name: string
  items: SideNavItem[]
}

const SideNavItems: SideNavGroup[] = [
  {
    name: "Overview",
    items: [
      { href: "/", icon: LayoutDashboard, title: "Dashboard" },
      { href: "/activity", icon: Activity, title: "Activity" },
    ],
  },
  {
    name: "Workspace",
    items: [
      { href: "/items", icon: Folder, title: "Items" },
      { href: "/resources", icon: Layers, title: "Resources" },
      { href: "/billing", icon: CreditCard, title: "Billing" },
    ],
  },
]

function AppSideNavBar() {
  const { pathname } = useLocation()
  return (
    <SideNav collapsible>
      {SideNavItems.map((item) => (
        <SideNavSection key={item.name} title={item.name}>
          {item.items.map((navItem, index) => (
            <SideNavItem
              label={navItem.title}
              icon={navItem.icon}
              href={navItem.href}
              isSelected={navItem.href == pathname}
              key={index + navItem.title}
              collapsible={{ defaultIsCollapsed: true }}
            >
              {navItem.subItems && navItem.subItems.length > 0
                ? navItem.subItems.map((subItem) => (
                    <SideNavItem
                      label={subItem.title}
                      icon={subItem.icon}
                      href={subItem.href}
                      isSelected={subItem.href == pathname}
                      key={index + subItem.title}
                    />
                  ))
                : null}
            </SideNavItem>
          ))}
        </SideNavSection>
      ))}
    </SideNav>
  )
}

function RouteComponent() {
  return (
    <AppShell sideNav={<AppSideNavBar />}>
      <Outlet />
    </AppShell>
  )
}
