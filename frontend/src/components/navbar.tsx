import { Link } from "@heroui/link";
import { Button } from "@heroui/button";
import {
  Navbar as HeroUINavbar,
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  NavbarMenuToggle,
  NavbarMenu,
  NavbarMenuItem,
} from "@heroui/navbar";
import { useLocation } from "react-router-dom";
import {
  HomeIcon,
  UsersIcon,
  TrendingUpIcon,
  TrendingDownIcon,
  PiggyBankIcon,
} from "lucide-react";

import { siteConfig } from "@/config/site";
import { ThemeSwitch } from "@/components/theme-switch";
import { Logo } from "@/components/icons";

// Icon mapping function
const getIcon = (iconName: string) => {
  const iconMap = {
    HomeIcon,
    HouseholdIcon: UsersIcon,
    IncomeIcon: TrendingUpIcon,
    ExpensesIcon: TrendingDownIcon,
    SavingsIcon: PiggyBankIcon,
  };

  const IconComponent = iconMap[iconName as keyof typeof iconMap];

  return IconComponent ? <IconComponent size={16} /> : null;
};

// Section color mapping function
const getSectionColor = (
  href: string,
): "default" | "secondary" | "success" | "danger" | "warning" | "primary" => {
  const colorMap: Record<
    string,
    "default" | "secondary" | "success" | "danger" | "warning" | "primary"
  > = {
    "/": "default", // Home - neutral color
    "/household": "secondary", // Household - purple/violet
    "/income": "success", // Income - green
    "/expenses": "danger", // Expenses - red
    "/savings": "warning", // Savings - orange/yellow
  };

  return colorMap[href] || "default";
};

export const Navbar = () => {
  const location = useLocation();

  return (
    <HeroUINavbar maxWidth="xl" position="sticky">
      <NavbarContent className="basis-1/5 sm:basis-full" justify="start">
        <NavbarBrand className="gap-3 max-w-fit">
          <Link
            className="flex justify-start items-center gap-1"
            color="foreground"
            href="/"
          >
            <Logo />
            <p className="font-bold text-inherit">Household Finance</p>
          </Link>
        </NavbarBrand>
        <div className="hidden lg:flex gap-2 justify-start ml-2">
          {siteConfig.navItems.map((item) => {
            const isActive = location.pathname === item.href;
            const sectionColor = getSectionColor(item.href);

            return (
              <NavbarItem key={item.href}>
                <Button
                  as={Link}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
                    isActive
                      ? `bg-${sectionColor} text-${sectionColor}-foreground`
                      : "hover:bg-default-100"
                  }`}
                  color={
                    isActive
                      ? (sectionColor as
                          | "default"
                          | "secondary"
                          | "success"
                          | "danger"
                          | "warning"
                          | "primary")
                      : "default"
                  }
                  href={item.href}
                  size="sm"
                  variant={isActive ? "solid" : "light"}
                >
                  {getIcon(item.icon)}
                  {item.label}
                </Button>
              </NavbarItem>
            );
          })}
        </div>
      </NavbarContent>

      <NavbarContent
        className="hidden lg:flex basis-1/5 sm:basis-full"
        justify="end"
      >
        <NavbarItem className="hidden lg:flex gap-2">
          <ThemeSwitch />
        </NavbarItem>
      </NavbarContent>

      <NavbarContent className="lg:hidden basis-1 pl-4" justify="end">
        <ThemeSwitch />
        <NavbarMenuToggle />
      </NavbarContent>

      <NavbarMenu>
        <div className="mx-4 mt-2 flex flex-col gap-2">
          {siteConfig.navMenuItems.map((item, index) => {
            const isActive = location.pathname === item.href;
            const sectionColor = getSectionColor(item.href);

            return (
              <NavbarMenuItem key={`${item.href}-${index}`}>
                <Button
                  as={Link}
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-colors justify-start w-full ${
                    isActive
                      ? `bg-${sectionColor} text-${sectionColor}-foreground`
                      : "hover:bg-default-100"
                  }`}
                  color={
                    isActive
                      ? (sectionColor as
                          | "default"
                          | "secondary"
                          | "success"
                          | "danger"
                          | "warning"
                          | "primary")
                      : "default"
                  }
                  href={item.href}
                  size="lg"
                  variant={isActive ? "solid" : "ghost"}
                >
                  {getIcon(item.icon)}
                  {item.label}
                </Button>
              </NavbarMenuItem>
            );
          })}
        </div>
      </NavbarMenu>
    </HeroUINavbar>
  );
};
