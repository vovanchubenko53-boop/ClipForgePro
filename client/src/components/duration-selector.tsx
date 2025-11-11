import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface DurationSelectorProps {
  value: number;
  onChange: (value: number) => void;
}

const PRESET_DURATIONS = [60, 90, 120, 180];

export function DurationSelector({ value, onChange }: DurationSelectorProps) {
  const [isCustom, setIsCustom] = useState(false);

  const handlePresetClick = (duration: number) => {
    setIsCustom(false);
    onChange(duration);
  };

  const handleCustomClick = () => {
    setIsCustom(true);
  };

  return (
    <div className="space-y-4">
      <label className="text-sm font-medium">Clip Duration</label>
      
      <div className="grid grid-cols-5 gap-3">
        {PRESET_DURATIONS.map((duration) => (
          <Button
            key={duration}
            variant={!isCustom && value === duration ? "default" : "outline"}
            onClick={() => handlePresetClick(duration)}
            className="toggle-elevate data-[selected=true]:toggle-elevated"
            data-selected={!isCustom && value === duration}
            data-testid={`button-duration-${duration}`}
          >
            {duration}s
          </Button>
        ))}
        
        <Button
          variant={isCustom ? "default" : "outline"}
          onClick={handleCustomClick}
          className="toggle-elevate data-[selected=true]:toggle-elevated"
          data-selected={isCustom}
          data-testid="button-duration-custom"
        >
          Custom
        </Button>
      </div>

      {isCustom && (
        <div className="flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-200">
          <Input
            type="number"
            min={30}
            max={300}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="border-2"
            data-testid="input-custom-duration"
          />
          <span className="text-sm text-muted-foreground whitespace-nowrap">seconds</span>
        </div>
      )}
    </div>
  );
}
