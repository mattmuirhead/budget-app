import { Card, CardBody, CardHeader } from "@heroui/card";
import { TrendingUpIcon, TrendingDownIcon, PiggyBankIcon } from "lucide-react";

import { HouseholdMember } from "@/types";

interface MemberBreakdownProps {
  members: HouseholdMember[];
  memberData: {
    memberId: string;
    totalAmount: number;
    count: number;
  }[];
  viewPeriod: string;
  type: "income" | "expense" | "savings";
  title: string;
  totalAmount: number;
  totalCount: number;
}

export default function MemberBreakdown({
  members,
  memberData,
  viewPeriod,
  type,
  title,
  totalAmount,
  totalCount,
}: MemberBreakdownProps) {
  const getMemberName = (memberId: string) => {
    if (memberId === "household") {
      return "Household";
    }
    const member = members.find((m) => m.id === memberId);

    return member?.name || "Unknown";
  };

  const IconComponent =
    type === "income"
      ? TrendingUpIcon
      : type === "savings"
        ? PiggyBankIcon
        : TrendingDownIcon;
  const iconColor =
    type === "income"
      ? "text-green-600"
      : type === "savings"
        ? "text-yellow-600"
        : "text-red-600";
  const bgColor =
    type === "income"
      ? "bg-green-100"
      : type === "savings"
        ? "bg-yellow-100"
        : "bg-red-100";
  const textColor =
    type === "income"
      ? "text-green-600"
      : type === "savings"
        ? "text-yellow-600"
        : "text-red-600";

  return (
    <Card className="mb-8">
      <CardHeader>
        <h3 className="text-lg font-semibold">{title}</h3>
      </CardHeader>
      <CardBody>
        {/* Total Summary */}
        <div className="flex items-center gap-4 mb-6 p-4 bg-default-100 rounded-lg">
          <div className={`p-3 ${bgColor} rounded-lg`}>
            <IconComponent className={`w-6 h-6 ${iconColor}`} />
          </div>
          <div>
            <h3 className="text-lg font-semibold">
              Total{" "}
              {type === "income"
                ? "Income"
                : type === "savings"
                  ? "Savings"
                  : "Expenses"}{" "}
              ({viewPeriod})
            </h3>
            <p className={`text-2xl font-bold ${textColor}`}>
              £
              {totalAmount.toLocaleString("en-GB", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
            <p className="text-sm text-default-500">
              {totalCount} {type}
              {totalCount !== 1 ? "s" : ""} recorded
            </p>
          </div>
        </div>

        {/* Member Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {memberData.map(({ memberId, totalAmount, count }) => (
            <div
              key={memberId}
              className="flex items-center gap-4 p-4 bg-default-50 rounded-lg"
            >
              <div className={`p-3 ${bgColor} rounded-lg`}>
                <IconComponent className={`w-6 h-6 ${iconColor}`} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold">{getMemberName(memberId)}</h4>
                </div>
                <p className={`text-xl font-bold ${textColor}`}>
                  £
                  {totalAmount.toLocaleString("en-GB", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </p>
                <p className="text-sm text-default-500">
                  {count} {type}
                  {count !== 1 ? "s" : ""} ({viewPeriod})
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardBody>
    </Card>
  );
}
