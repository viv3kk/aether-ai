import React from "react";
import WeekdayRatesCard from "./WeekdayRatesCard";
import WeekendRatesCard from "./WeekendRatesCard";
import LastMinuteBoostCard from "./LastMinuteBoostCard";
import BasePriceInput from "./BasePriceInput";

const PricingDashboard = () => {
  return (
    <div className="space-y-6">
      <BasePriceInput />
      {/* Weekday Rates */}
      <WeekdayRatesCard />
      {/* Weekend Rates */}
      <WeekendRatesCard />
      {/* Boost Pricing */}
      <LastMinuteBoostCard />
    </div>
  );
};

export default PricingDashboard;
