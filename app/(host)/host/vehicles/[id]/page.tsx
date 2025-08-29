// Server component - handles async params
export default async function VehicleDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: vehicleId } = await params
  
  // For now, redirect or show a simple message since the client component needs to be separated
  return (
    <div className="p-8">
      <h1>Vehicle Details for ID: {vehicleId}</h1>
      <p>This page is being refactored to properly separate server and client components.</p>
    </div>
  )
} 