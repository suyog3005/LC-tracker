"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { RefreshCw, Users, BookOpen, Trophy, TrendingUp, AlertCircle } from "lucide-react"
import { QuestionDetailModal } from "@/components/question-detail-modal"
import { ErrorBoundary } from "@/components/error-boundary"
import { ConnectionStatus } from "@/components/connection-status"
import { useQuestions, useUsers, useStats, useRefreshData } from "@/hooks/use-api"

export default function Dashboard() {
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(null)

  const { questions, loading: questionsLoading, error: questionsError, refetch: refetchQuestions } = useQuestions()
  const { users, loading: usersLoading, error: usersError, refetch: refetchUsers } = useUsers()
  const { stats, loading: statsLoading, error: statsError, refetch: refetchStats } = useStats()
  const { refresh, refreshing, error: refreshError } = useRefreshData()

  console.log("[v0] Questions data:", questions)
  console.log("[v0] Users data:", users)
  console.log("[v0] Stats data:", stats)

  const loading = questionsLoading || usersLoading || statsLoading
  const hasError = questionsError || usersError || statsError || refreshError

  const handleRefresh = async () => {
    console.log("[v0] Starting refresh...")
    const success = await refresh()
    console.log("[v0] Refresh result:", success)
    if (success) {
      console.log("[v0] Waiting for backend to process refresh...")
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Refetch all data after successful refresh
      console.log("[v0] Refetching all data...")
      await Promise.all([refetchQuestions(), refetchUsers(), refetchStats()])
      console.log("[v0] Data refetch complete")
    }
  }

  const getSolveRate = (solved: number, total: number) => {
    return total > 0 ? Math.round((solved / total) * 100) : 0
  }

  const getDifficultyColor = (solveRate: number) => {
    if (solveRate >= 70) return "bg-green-100 text-green-800"
    if (solveRate >= 30) return "bg-yellow-100 text-yellow-800"
    return "bg-red-100 text-red-800"
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          className="flex items-center gap-2"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <RefreshCw className="h-4 w-4 animate-spin" />
          <span>Loading dashboard...</span>
        </motion.div>
      </div>
    )
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <motion.header
          className="border-b bg-card"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                <h1 className="text-3xl font-bold text-balance">LeetCode Tracker Dashboard</h1>
                <p className="text-muted-foreground mt-1">Monitor coding progress across your team</p>
              </motion.div>
              <motion.div
                className="flex items-center gap-3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                <ConnectionStatus />
                <Button onClick={handleRefresh} disabled={refreshing} className="flex items-center gap-2">
                  <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
                  {refreshing ? "Refreshing..." : "Refresh Data"}
                </Button>
              </motion.div>
            </div>
          </div>
        </motion.header>

        <div className="container mx-auto px-6 py-8">
          {/* Error Alert */}
          {hasError && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{questionsError || usersError || statsError || refreshError}</AlertDescription>
              </Alert>
            </motion.div>
          )}

          {/* Stats Cards */}
          {stats && (
            <motion.div
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              {[
                { title: "Total Users", value: stats.total_users, icon: Users },
                { title: "Total Questions", value: stats.total_questions, icon: BookOpen },
                { title: "Total Solutions", value: stats.total_solutions, icon: Trophy },
                { title: "Avg per User", value: stats.average_solutions_per_user.toFixed(1), icon: TrendingUp },
              ].map((stat, index) => (
                <motion.div
                  key={stat.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                  whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
                >
                  <Card className="transition-shadow hover:shadow-md">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                      <stat.icon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <motion.div
                        className="text-2xl font-bold"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                      >
                        {stat.value}
                      </motion.div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* Main Content Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
            <Tabs defaultValue="questions" className="space-y-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="questions">Question-wise View</TabsTrigger>
                <TabsTrigger value="users">User-wise View</TabsTrigger>
              </TabsList>

              <AnimatePresence mode="wait">
                <TabsContent value="questions" className="space-y-4">
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card>
                      <CardHeader>
                        <CardTitle>Questions Overview</CardTitle>
                        <CardDescription>Click on any question to see detailed user breakdown</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead className="w-16">Q#</TableHead>
                              <TableHead>Question Name</TableHead>
                              <TableHead className="text-center">Solved / Total</TableHead>
                              <TableHead className="text-center">Success Rate</TableHead>
                              <TableHead className="text-center">Difficulty</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {questions.map((question, index) => {
                              const solveRate = getSolveRate(question.solved, question.total)
                              const uniqueKey = question.slug || `question-${question.id || index}`
                              return (
                                <motion.tr
                                  key={uniqueKey}
                                  className="cursor-pointer hover:bg-muted/50 transition-colors"
                                  onClick={() => setSelectedQuestion(question.slug)}
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ duration: 0.3, delay: index * 0.05 }}
                                  whileHover={{ scale: 1.01, transition: { duration: 0.2 } }}
                                  whileTap={{ scale: 0.99 }}
                                >
                                  <TableCell className="font-mono">{question.id}</TableCell>
                                  <TableCell className="font-medium">{question.name}</TableCell>
                                  <TableCell className="text-center">
                                    {question.solved} / {question.total}
                                  </TableCell>
                                  <TableCell className="text-center">
                                    <span className="font-mono">{solveRate}%</span>
                                  </TableCell>
                                  <TableCell className="text-center">
                                    <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.2 }}>
                                      <Badge className={getDifficultyColor(solveRate)}>
                                        {solveRate >= 70 ? "Easy" : solveRate >= 30 ? "Medium" : "Hard"}
                                      </Badge>
                                    </motion.div>
                                  </TableCell>
                                </motion.tr>
                              )
                            })}
                          </TableBody>
                        </Table>
                      </CardContent>
                    </Card>
                  </motion.div>
                </TabsContent>

                <TabsContent value="users" className="space-y-4">
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Card>
                      <CardHeader>
                        <CardTitle>Users Overview</CardTitle>
                        <CardDescription>Track individual user progress and solved questions</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Username</TableHead>
                              <TableHead>Phone Number</TableHead>
                              <TableHead className="text-center">Solved Count</TableHead>
                              <TableHead>Recent Solutions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {users.map((user, index) => {
                              const uniqueKey = user.username || `user-${index}`
                              return (
                                <motion.tr
                                  key={uniqueKey}
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ duration: 0.3, delay: index * 0.05 }}
                                  whileHover={{
                                    backgroundColor: "rgba(0, 0, 0, 0.02)",
                                    transition: { duration: 0.2 },
                                  }}
                                >
                                  <TableCell className="font-medium">{user.username}</TableCell>
                                  <TableCell className="font-mono text-sm">{user.phone_number}</TableCell>
                                  <TableCell className="text-center">
                                    <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.2 }}>
                                      <Badge variant="secondary">{user.solved_questions.length}</Badge>
                                    </motion.div>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex flex-wrap gap-1">
                                      {user.solved_questions.slice(0, 3).map((slug, badgeIndex) => {
                                        const badgeKey = slug || `badge-${uniqueKey}-${badgeIndex}`
                                        return (
                                          <motion.div
                                            key={badgeKey}
                                            initial={{ opacity: 0, scale: 0.8 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ duration: 0.2, delay: badgeIndex * 0.1 }}
                                            whileHover={{ scale: 1.05 }}
                                          >
                                            <Badge variant="outline" className="text-xs">
                                              {slug}
                                            </Badge>
                                          </motion.div>
                                        )
                                      })}
                                      {user.solved_questions.length > 3 && (
                                        <motion.div
                                          key={`more-${uniqueKey}`}
                                          initial={{ opacity: 0, scale: 0.8 }}
                                          animate={{ opacity: 1, scale: 1 }}
                                          transition={{ duration: 0.2, delay: 0.3 }}
                                          whileHover={{ scale: 1.05 }}
                                        >
                                          <Badge variant="outline" className="text-xs">
                                            +{user.solved_questions.length - 3} more
                                          </Badge>
                                        </motion.div>
                                      )}
                                    </div>
                                  </TableCell>
                                </motion.tr>
                              )
                            })}
                          </TableBody>
                        </Table>
                      </CardContent>
                    </Card>
                  </motion.div>
                </TabsContent>
              </AnimatePresence>
            </Tabs>
          </motion.div>
        </div>

        {/* Question Detail Modal */}
        <AnimatePresence>
          {selectedQuestion && (
            <QuestionDetailModal questionSlug={selectedQuestion} onClose={() => setSelectedQuestion(null)} />
          )}
        </AnimatePresence>
      </div>
    </ErrorBoundary>
  )
}
