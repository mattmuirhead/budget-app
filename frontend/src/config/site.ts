export type SiteConfig = typeof siteConfig;

export const siteConfig = {
  name: "Household Finance Tracker",
  description:
    "Track your household finances with ease. Manage income and expenses for your family.",
  navItems: [
    {
      label: "Household",
      href: "/household",
      icon: "HouseholdIcon",
    },
    {
      label: "Income",
      href: "/income",
      icon: "IncomeIcon",
    },
    {
      label: "Expenses",
      href: "/expenses",
      icon: "ExpensesIcon",
    },
    {
      label: "Savings",
      href: "/savings",
      icon: "SavingsIcon",
    },
  ],
  navMenuItems: [
    {
      label: "Home",
      href: "/",
      icon: "HomeIcon",
    },
    {
      label: "Household",
      href: "/household",
      icon: "HouseholdIcon",
    },
    {
      label: "Income",
      href: "/income",
      icon: "IncomeIcon",
    },
    {
      label: "Expenses",
      href: "/expenses",
      icon: "ExpensesIcon",
    },
    {
      label: "Savings",
      href: "/savings",
      icon: "SavingsIcon",
    },
  ],
  links: {
    github: "https://github.com/your-username/household-finance-app",
    twitter: "https://twitter.com/your-handle",
    docs: "https://your-docs-site.com",
    discord: "https://discord.gg/your-server",
    sponsor: "https://patreon.com/your-handle",
  },
};
