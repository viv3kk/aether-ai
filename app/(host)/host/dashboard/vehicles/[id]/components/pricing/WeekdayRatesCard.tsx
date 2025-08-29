import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Copy, Info, Loader2, Pencil, XCircle } from "lucide-react";
import type { RateMap, Weekday } from "./types";
import { useBusinessVehicleDetails } from "@/lib/hooks/use-business-vehicle-details";
import { Input } from "@/components/ui/input";

const days: Weekday[] = ["Monday", "Tuesday", "Wednesday", "Thursday"];
type Pricing = {
  basePriceInCents: number;
  dailyPriceInCents: Record<string, number>;
  boostPricingInPercentage: number;
};

export default function WeekdayRatesCard() {
  const [rates, setRates] = useState<RateMap>({});
  const [savedDays, setSavedDays] = useState<Record<string, boolean>>({});
  const [basePrice, setBasePrice] = useState(0);
  const [boostPercentage, setBoostPercentage] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [initialPricing, setInitialPricing] = useState<Pricing | null>(null);
  const { vehicle, updatePricing, isUpdating } = useBusinessVehicleDetails();
  const [changedDays, setChangedDays] = useState<Set<Weekday>>(new Set());

  // Build weekday rates from vehicle.pricing
  useEffect(() => {
    if (vehicle?.pricing) {
      const dailyCents = vehicle.pricing.dailyPriceInCents || {};
      const baseCents = vehicle.pricing.basePriceInCents;

      const newRates: RateMap = {
        Monday: (dailyCents["1"] ?? baseCents) / 100,
        Tuesday: (dailyCents["2"] ?? baseCents) / 100,
        Wednesday: (dailyCents["3"] ?? baseCents) / 100,
        Thursday: (dailyCents["4"] ?? baseCents) / 100,
        Friday: (dailyCents["5"] ?? baseCents) / 100,
        Saturday: (dailyCents["6"] ?? baseCents) / 100,
        Sunday: (dailyCents["7"] ?? baseCents) / 100,
      };
      setInitialPricing(vehicle.pricing);
      setBoostPercentage(vehicle.pricing.boostPricingInPercentage)
      setBasePrice(baseCents);
      setRates(newRates);
    }
  }, [vehicle]);

  const handleRateChange = (day: Weekday, value: number) => {
    const updated = { ...rates, [day]: value };
    setRates(updated);
    setChangedDays((prev) => new Set(prev).add(day));
  };

  const copyMondayToAll = () => {
    const mondayRate = rates.Monday;
    const copied = days.reduce((acc, day) => {
      acc[day] = mondayRate;
      return acc;
    }, {} as RateMap);
    setRates(copied);
  };

  const handleSavePricing = async () => {
    try {
      const toCents = (val: number) => Math.round(val * 100);

      const pricingPayload = {
        pricing: {
          basePriceInCents: basePrice,
          dailyPriceInCents: {
            "1": toCents(rates.Monday),
            "2": toCents(rates.Tuesday),
            "3": toCents(rates.Wednesday),
            "4": toCents(rates.Thursday),
            "5": toCents(rates.Friday),
            "6": toCents(rates.Saturday),
            "7": toCents(rates.Sunday),
          },
          boostPricingInPercentage: boostPercentage,
        },
      };

      await updatePricing(pricingPayload);
      const updatedSavedDays: Record<string, boolean> = {};
      changedDays.forEach((day) => {
        updatedSavedDays[day] = true;
      });
      setSavedDays((prev) => ({ ...prev, ...updatedSavedDays }));

      // Clear savedDays after 3 seconds
      setTimeout(() => {
        setSavedDays((prev) => {
          const cleared = { ...prev };
          changedDays.forEach((day) => {
            delete cleared[day];
          });
          return cleared;
        });
      }, 3000);

      setChangedDays(new Set()); // Reset changed days
      setIsEditing(false)
    } catch (error) {
      console.error("Failed to save weekday pricing:", error);
    }
  };

  const handleCancel = () => {
    if (!initialPricing?.dailyPriceInCents) return;

    setRates((prev) => ({
      ...prev,
      Monday: initialPricing.dailyPriceInCents["1"] / 100,
      Tuesday: initialPricing.dailyPriceInCents["2"] / 100,
      Wednesday: initialPricing.dailyPriceInCents["3"] / 100,
      Thursday: initialPricing.dailyPriceInCents["4"] / 100,
    }));
    setIsEditing(false);
  };

  return (
    <div className="border rounded-xl p-6 bg-white space-y-4 shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center font-semibold text-lg gap-2">
          Weekdays Rates
          <div className="relative group ml-1 mt-1">
            <Info className="w-4 h-4 text-gray-400 cursor-help" />
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-black text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap">
              Monday through Thursday typically have lower demand
            </div>
          </div>
        </div>

        {!isEditing ? (
          <Button
            variant="ghost"
            className="text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-100/50 hover:bg-blue-100"
            onClick={() => setIsEditing(true)}
          >
            <Pencil className="w-4 h-4 mr-1" />
            Edit
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              className="text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-100/50 hover:bg-blue-100"
              onClick={copyMondayToAll}
            >
              <Copy className="w-4 h-4 mr-1" />
              Copy Monday to All
            </Button>
            {/* Save Button - Primary action */}
            <Button
              onClick={handleSavePricing}
              disabled={isUpdating}
              className="bg-green-600 text-white hover:bg-green-700 focus:ring-2 focus:ring-green-400 focus:outline-none text-sm font-medium px-4 py-2 rounded-lg flex items-center gap-2 shadow"
            >
              {isUpdating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4 mr-1" />
                  Save Changes
                </>
              )}
            </Button>

            {/* Cancel Button - Secondary/ghost action */}
            <Button
              variant="ghost"
              onClick={handleCancel}
              className="text-gray-600 hover:text-red-600 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-300 text-sm font-medium flex items-center gap-2 px-4 py-2 rounded-lg"
            >
              <XCircle className="w-4 h-4" />
              Cancel
            </Button>
          </div>
        )}
      </div>

      {/* Subtext */}
      <p className="text-sm text-gray-600">
        Define prices for Monday through Thursday
      </p>

      {/* Copy Button */}
      {/* {isEditing && (
        <Button
          variant="ghost"
          className="text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-100/50 hover:bg-blue-100"
          onClick={copyMondayToAll}
        >
          <Copy className="w-4 h-4 mr-1" />
          Copy Monday to All
        </Button>
      )} */}

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {days.map((day) => (
          <div
            key={day}
            className="bg-gray-50 border rounded-lg p-3 flex flex-col gap-1"
          >
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium">{day}</label>
              {savedDays[day] && (
                <span className="flex items-center text-green-600 text-xs space-x-1 animate-fade-in">
                  <Check width={15} height={15} />
                  <span>Saved</span>
                </span>
              )}
            </div>

            <div className="flex items-center border rounded px-2 py-1 bg-white focus-within:ring-2 focus-within:ring-blue-500">
              <span className="text-gray-400 mr-1">$</span>
              <Input
                type="number"
                value={rates[day] ?? ""}
                onChange={(e) => handleRateChange(day, Number(e.target.value))}
                className="flex-1 text-sm py-1"
                disabled={!isEditing}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
