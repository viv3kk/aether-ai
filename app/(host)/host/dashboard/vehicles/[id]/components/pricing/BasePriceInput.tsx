import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Loader2, Pencil, XCircle } from "lucide-react";
import { useBusinessVehicleDetails } from "@/lib/hooks/use-business-vehicle-details";
import { Input } from "@/components/ui/input";

export default function BasePriceInput() {
  const { vehicle, updatePricing, isUpdating } = useBusinessVehicleDetails();
  const [basePrice, setBasePrice] = useState(0);
  const [saved, setSaved] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (vehicle?.pricing?.basePriceInCents) {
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

  const handleSave = async () => {
    try {
      const toCents = (val: number) => Math.round(val * 100);

      const pricingPayload = {
        pricing: {
          basePriceInCents: toCents(basePrice),
          dailyPriceInCents: vehicle?.pricing?.dailyPriceInCents ?? {},
        },
      };

      await updatePricing(pricingPayload);

      setSaved(true);
      setIsEditing(false);
    } catch (error) {
      console.error("Failed to save base price:", error);
    }
  };

  const handleCancel = () => {
    if (vehicle?.pricing?.basePriceInCents) {
      setBasePrice(vehicle.pricing.basePriceInCents / 100);
    }
    setIsEditing(false);
  };

  const handleEditing = () => {
    setIsEditing(true);
  };

  return (
    <div className="border rounded-xl p-6 bg-white space-y-4 shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="text-blue-600 font-semibold text-lg">Base Price</div>
        {!isEditing ? (
          <Button
            variant="ghost"
            className="text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-100/50 hover:bg-blue-100"
            onClick={handleEditing}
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
        This price will be used as the fallback for any unspecified day.
      </p>

      {/* Input */}
      <div className="flex items-center border rounded px-2 py-1 bg-white focus-within:ring-2 focus-within:ring-blue-500">
        <span className="text-gray-400 mr-1">$</span>
        <Input
          type="number"
          value={basePrice}
          onChange={(e) => setBasePrice(Number(e.target.value))}
          className="flex-1 outline-none text-sm py-1"
          placeholder="0.00"
          disabled={!isEditing}
        />
        {saved && (
          <span className="flex items-center text-green-600 text-xs space-x-1 animate-fade-in">
            <Check className="w-4 h-4 mr-1" />
            Saved
          </span>
        )}
      </div>
    </div>
  );
}
