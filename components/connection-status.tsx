"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { Wifi, WifiOff } from "lucide-react"
import { apiClient } from "@/lib/api"

export function ConnectionStatus() {
  const [isConnected, setIsConnected] = useState<boolean | null>(null)
  const [lastCheck, setLastCheck] = useState<Date | null>(null)

  useEffect(() => {
    const checkConnection = async () => {
      try {
        await apiClient.healthCheck()
        setIsConnected(true)
        setLastCheck(new Date())
      } catch (error) {
        setIsConnected(false)
        setLastCheck(new Date())
      }
    }

    // Initial check
    checkConnection()

    // Check every 30 seconds
    const interval = setInterval(checkConnection, 30000)

    return () => clearInterval(interval)
  }, [])

  if (isConnected === null) {
    return null // Don't show anything while checking
  }

  return (
    <Badge variant={isConnected ? "default" : "destructive"} className="flex items-center gap-1 text-xs">
      {isConnected ? (
        <>
          <Wifi className="h-3 w-3" />
          Connected
        </>
      ) : (
        <>
          <WifiOff className="h-3 w-3" />
          Disconnected
        </>
      )}
    </Badge>
  )
}
