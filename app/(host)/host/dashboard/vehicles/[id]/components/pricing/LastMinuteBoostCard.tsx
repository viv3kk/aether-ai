import React, { useEffect, useState } from "react";
import { Info, Zap, Pencil, Check, XCircle, Loader2 } from "lucide-react";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useBusinessVehicleDetails } from "@/lib/hooks/use-business-vehicle-details";
import { cn } from "@/lib/utils";

const boostOptions = [0, 1, 2, 3, 5, 10, 15];

export default function LastMinuteBoostCard() {
  const { vehicle, updateLastMinuteBoost, isUpdating } =
    useBusinessVehicleDetails();

  const [boostPercentage, setBoostPercentage] = useState(0);
  const [basePrice, setBasePrice] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (vehicle?.pricing) {
      setBoostPercentage(vehicle.pricing.boostPricingInPercentage ?? 0);
      setBasePrice(vehicle.pricing.basePriceInCents / 100);
    }
  }, [vehicle]);

  useEffect(() => {
      if (saved) {
        const timer = setTimeout(() => {
          setSaved(false);
        }, 3000); // 3 seconds
  
        return () => clearTimeout(timer);
      }
    }, [saved]);

  const boostAmount = +(basePrice * (boostPercentage / 100)).toFixed(2);
  const boostedPrice = +(basePrice + boostAmount).toFixed(2);

  const handleSave = async () => {
    try {
      await updateLastMinuteBoost(boostPercentage);
      setSaved(true);
      setSaved(false)
    } catch (error) {
      console.error("Failed to update boost:", error);
    }
  };

  const handleCancel = () => {
    if (vehicle?.pricing) {
      setBoostPercentage(vehicle.pricing.boostPricingInPercentage ?? 0);
    }
    setIsEditing(false);
  };

  return (
    <div className="border rounded-xl p-6 bg-white space-y-4 shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center text-yellow-600 font-semibold text-lg gap-2">
          <Zap className="w-5 h-5" />
          Last-minute boost pricing
          <div className="relative group ml-1 mt-1">
            <Info className="w-4 h-4 text-gray-400 cursor-help" />
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-black text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity z-10 whitespace-nowrap">
              Automatically increase prices for same-day bookings
            </div>
          </div>
        </div>

        {!isEditing ? (
          <Button
            variant="ghost"
            className="text-sm font-medium text-yellow-600 hover:text-yellow-700 bg-yellow-200/50 hover:bg-yellow-100"
            onClick={() => setIsEditing(true)}
          >
            <Pencil className="w-4 h-4 mr-1" />
            Edit
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <Button
              onClick={handleSave}
              disabled={isUpdating}
              className="bg-green-600 text-white hover:bg-green-700 text-sm font-medium px-4 py-2 rounded-lg flex items-center gap-2 shadow"
            >
              {isUpdating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  Save
                </>
              )}
            </Button>

            <Button
              variant="ghost"
              onClick={handleCancel}
              className="text-gray-600 hover:text-red-600 hover:bg-red-50 text-sm font-medium flex items-center gap-2 px-4 py-2 rounded-lg"
            >
              <XCircle className="w-4 h-4" />
              Cancel
            </Button>
          </div>
        )}
      </div>

      <p className="text-sm text-gray-600">
        Automatically increase your price for same-day bookings.
      </p>

      {/* Selector & Preview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className={cn("space-y-2")}>
          <label className="text-sm font-medium text-gray-700">
            Boost percentage
          </label>
          {/* <Select
            onValueChange={(val) => setBoostPercentage(Number(val))}
            value={boostPercentage.toString()}
            disabled={!isEditing}
          >
            <SelectTrigger className="w-40">
              <span>{boostPercentage}%</span>
            </SelectTrigger>
            <SelectContent>
              {boostOptions.map((opt) => (
                <SelectItem key={opt} value={opt.toString()}>
                  {opt}%
                </SelectItem>
              ))}
            </SelectContent>
          </Select> */}
          {isEditing ? (
            <Select
              onValueChange={(val) => setBoostPercentage(Number(val))}
              value={boostPercentage.toString()}
            >
              <SelectTrigger className="w-40">
                <span>{boostPercentage}%</span>
              </SelectTrigger>
              <SelectContent>
                {boostOptions.map((opt) => (
                  <SelectItem key={opt} value={opt.toString()}>
                    {opt}%
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <div className="text-sm text-gray-800 font-medium bg-yellow-200/50 rounded px-3 py-1 w-fit">
              {boostPercentage}% boost
            </div>
          )}

          {saved && (
            <div className="text-green-600 text-sm mt-1 flex items-center gap-1">
              <Check className="w-4 h-4" /> Boost percentage saved
            </div>
          )}
          <p className="text-sm text-gray-600 mt-2">
            With <span className="font-semibold">{boostPercentage}%</span>{" "}
            boost, your same-day booking price will be{" "}
            <span className="text-blue-600 font-medium">${boostedPrice}</span> (
            <span className="text-gray-500">${basePrice}</span> +{" "}
            <span className="text-gray-500">${boostAmount}</span>)
          </p>
        </div>

        {/* Preview Card */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Live Preview
          </label>
          <div className="border rounded-lg bg-blue-50 p-4">
            <h3 className="font-semibold">
              {vehicle?.make} {vehicle?.model}
            </h3>
            <p className="text-sm text-gray-500 mb-2">Same-day booking</p>
            <p className="text-2xl text-blue-600 font-bold">${boostedPrice}</p>
          </div>
        </div>
      </div>

      {/* Example Box */}
      <div className="bg-green-50 border border-green-200 text-green-800 text-sm rounded-md px-4 py-3">
        <span className="font-semibold">Example: </span>If your base price is $
        {basePrice} and you choose a {boostPercentage}% increase, your price for
        same-day bookings will be{" "}
        <span className="font-semibold">${boostedPrice}</span> (${basePrice} + $
        {boostAmount}).
      </div>
    </div>
  );
}
