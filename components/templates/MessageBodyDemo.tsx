'use client'

import { useState } from 'react'
import { MessageBodyInput } from './MessageBodyInput'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function MessageBodyDemo() {
  const [messageBody, setMessageBody] = useState(`Hi @renter_first_name,

Welcome to your @vehicle_name rental! Your trip starts at @trip_start_time.

Please contact @host_name at @host_phone if you have any questions.

Best regards,
The Team`)

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>@ Mention Demo</CardTitle>
      </CardHeader>
      <CardContent>
        <MessageBodyInput
          value={messageBody}
          onChange={setMessageBody}
          placeholder="Type @ to insert variables..."
        />
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium mb-2">Preview:</h4>
          <pre className="text-sm whitespace-pre-wrap">{messageBody}</pre>
        </div>
      </CardContent>
    </Card>
  )
}