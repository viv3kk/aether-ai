import { useAppStore } from '@/lib/zustand'
import { OnboardingStep } from '@/lib/types/onboarding'
import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper"

// Update steps to match the actual onboarding flow
const steps = [
  {
    step: 1,
    value: OnboardingStep.LOCATION,
    title: "Location",
    description: "Where your car is located",
  },
  {
    step: 2,
    value: OnboardingStep.VIN,
    title: "VIN",
    description: "Vehicle identification number",
  },
  {
    step: 3,
    value: OnboardingStep.VEHICLE_DETAILS,
    title: "Details",
    description: "About your vehicle",
  },
  {
    step: 4,
    value: OnboardingStep.IMAGE_UPLOADS,
    title: "Photos",
    description: "Upload vehicle images",
  },
]

export function VehicleStepper() {
  const currentStep = useAppStore(state => state.currentStep)
  const goToStep = useAppStore(state => state.goToStep)
  
  // Find the index of the current step
  const currentStepIndex = steps.findIndex(s => s.value === currentStep)
  
  // Handle step change if user clicks on a completed step
  const handleStepChange = (stepIndex: number) => {
    const selectedStep = steps[stepIndex]
    // Only allow going back to previous steps or the current step
    if (stepIndex <= currentStepIndex) {
      goToStep(selectedStep.value)
    }
  }

  return (
    <div className="space-y-8">
      <Stepper 
        value={currentStepIndex + 1} 
        onValueChange={(value) => handleStepChange(value - 1)}
      >
        {steps.map(({ step, title, description }) => (
          <StepperItem
            key={step}
            step={step}
            className="relative flex-1 flex-col!"
          >
            <StepperTrigger 
              className="flex-col gap-3 rounded"
              // Disable future steps
              disabled={step > currentStepIndex + 1}
            >
              <StepperIndicator>
                {step <= currentStepIndex && (
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="h-4 w-4" 
                    viewBox="0 0 20 20" 
                    fill="currentColor"
                  >
                    <path 
                      fillRule="evenodd" 
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                      clipRule="evenodd" 
                    />
                  </svg>
                )}
              </StepperIndicator>
              <div className="space-y-0.5 px-2">
                <StepperTitle>{title}</StepperTitle>
                <StepperDescription className="max-sm:hidden">
                  {description}
                </StepperDescription>
              </div>
            </StepperTrigger>
            {step < steps.length && (
              <StepperSeparator className="absolute inset-x-0 top-3 left-[calc(50%+0.75rem+0.125rem)] -order-1 m-0 -translate-y-1/2 group-data-[orientation=horizontal]/stepper:w-[calc(100%-1.5rem-0.25rem)] group-data-[orientation=horizontal]/stepper:flex-none" />
            )}
          </StepperItem>
        ))}
      </Stepper>
    </div>
  )
}
