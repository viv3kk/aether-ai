import { useRouter } from 'next/navigation'
import {
  Stepper,
  StepperDescription,
  StepperIndicator,
  StepperItem,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper"

const steps = [
  {
    step: 1,
    value: 'user-info',
    title: "User Info",
    description: "Enter your personal information",
  },
  {
    step: 2,
    value: 'stripe-identity',
    title: "Identity Verification",
    description: "Verify your identity with Stripe",
  },
  {
    step: 3,
    value: 'vehicle-info',
    title: "Vehicle Info",
    description: "Provide details about your vehicle",
  },
  {
    step: 4,
    value: 'stripe-onboarding',
    title: "Payment Setup",
    description: "Set up your payment account",
  },
]

interface UserStepperProps {
  currentStep?: number
}

export function UserStepper({ currentStep = 1 }: UserStepperProps) {
  const router = useRouter()
  
  const handleStepChange = (stepIndex: number) => {
    const selectedStep = steps[stepIndex]
    switch (selectedStep.value) {
      case 'user-info':
        router.push('/host/onboarding/user')
        break
      case 'stripe-identity':
        router.push('/host/onboarding/identity')
        break
      case 'vehicle-info':
        router.push('/host/onboarding/vehicle')
        break
      case 'stripe-onboarding':
        router.push('/host/onboarding/stripe')
        break
      default:
        break
    }
  }

  return (
    <div className="space-y-8">
      <Stepper 
        value={currentStep} 
        onValueChange={handleStepChange}
      >
        {steps.map(({ step, title, description }) => (
          <StepperItem
            key={step}
            step={step}
            className="relative flex-1 flex-col!"
          >
            <StepperTrigger 
              className="flex-col gap-3 rounded"
              disabled={step > currentStep}
            >
              <StepperIndicator>
                {step < currentStep && (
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