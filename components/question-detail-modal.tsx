"use client"
import { motion, AnimatePresence } from "framer-motion"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CheckCircle, XCircle, Phone, AlertCircle } from "lucide-react"
import { useQuestionDetail } from "@/hooks/use-api"

interface User {
  username: string
  phone_number: string
  solved_questions: string[]
}

interface QuestionDetail {
  id: number
  name: string
  slug: string
  solved_users: User[]
  unsolved_users: User[]
}

interface QuestionDetailModalProps {
  questionSlug: string
  onClose: () => void
}

export function QuestionDetailModal({ questionSlug, onClose }: QuestionDetailModalProps) {
  const { questionDetail, loading, error } = useQuestionDetail(questionSlug)

  if (loading) {
    return (
      <Dialog open={true} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl">
          <motion.div
            className="flex items-center justify-center py-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <motion.div
              className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.3 }}
            />
          </motion.div>
        </DialogContent>
      </Dialog>
    )
  }

  if (error || !questionDetail) {
    return (
      <Dialog open={true} onOpenChange={onClose}>
        <DialogContent>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error || "Failed to load question details."}</AlertDescription>
            </Alert>
          </motion.div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          transition={{ duration: 0.3 }}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <motion.span
                className="font-mono text-sm text-muted-foreground"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
              >
                #{questionDetail.id}
              </motion.span>
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                {questionDetail.name}
              </motion.span>
            </DialogTitle>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay: 0.3 }}>
              <DialogDescription>
                {questionDetail.solved_users.length} of{" "}
                {questionDetail.solved_users.length + questionDetail.unsolved_users.length} users have solved this
                problem
              </DialogDescription>
            </motion.div>
          </DialogHeader>

          <motion.div
            className="mt-4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
          >
            <Tabs defaultValue="solved">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="solved" className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  Solved ({questionDetail.solved_users.length})
                </TabsTrigger>
                <TabsTrigger value="unsolved" className="flex items-center gap-2">
                  <XCircle className="h-4 w-4" />
                  Unsolved ({questionDetail.unsolved_users.length})
                </TabsTrigger>
              </TabsList>

              <AnimatePresence mode="wait">
                <TabsContent value="solved" className="mt-4">
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {questionDetail.solved_users.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Username</TableHead>
                            <TableHead>Phone Number</TableHead>
                            <TableHead className="text-center">Total Solved</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {questionDetail.solved_users.map((user, index) => (
                            <motion.tr
                              key={user.username}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.2, delay: index * 0.05 }}
                              whileHover={{
                                backgroundColor: "rgba(34, 197, 94, 0.05)",
                                transition: { duration: 0.2 },
                              }}
                            >
                              <TableCell className="font-medium flex items-center gap-2">
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  transition={{ duration: 0.2, delay: index * 0.05 + 0.1 }}
                                >
                                  <CheckCircle className="h-4 w-4 text-green-600" />
                                </motion.div>
                                {user.username}
                              </TableCell>
                              <TableCell className="font-mono text-sm flex items-center gap-2">
                                <Phone className="h-3 w-3" />
                                {user.phone_number}
                              </TableCell>
                              <TableCell className="text-center">
                                <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.2 }}>
                                  <Badge variant="secondary">{user.solved_questions.length}</Badge>
                                </motion.div>
                              </TableCell>
                            </motion.tr>
                          ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <motion.div
                        className="text-center py-8 text-muted-foreground"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                      >
                        No users have solved this problem yet.
                      </motion.div>
                    )}
                  </motion.div>
                </TabsContent>

                <TabsContent value="unsolved" className="mt-4">
                  <motion.div
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {questionDetail.unsolved_users.length > 0 ? (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Username</TableHead>
                            <TableHead>Phone Number</TableHead>
                            <TableHead className="text-center">Total Solved</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {questionDetail.unsolved_users.map((user, index) => (
                            <motion.tr
                              key={user.username}
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.2, delay: index * 0.05 }}
                              whileHover={{
                                backgroundColor: "rgba(239, 68, 68, 0.05)",
                                transition: { duration: 0.2 },
                              }}
                            >
                              <TableCell className="font-medium flex items-center gap-2">
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  transition={{ duration: 0.2, delay: index * 0.05 + 0.1 }}
                                >
                                  <XCircle className="h-4 w-4 text-red-600" />
                                </motion.div>
                                {user.username}
                              </TableCell>
                              <TableCell className="font-mono text-sm flex items-center gap-2">
                                <Phone className="h-3 w-3" />
                                {user.phone_number}
                              </TableCell>
                              <TableCell className="text-center">
                                <motion.div whileHover={{ scale: 1.1 }} transition={{ duration: 0.2 }}>
                                  <Badge variant="secondary">{user.solved_questions.length}</Badge>
                                </motion.div>
                              </TableCell>
                            </motion.tr>
                          ))}
                        </TableBody>
                      </Table>
                    ) : (
                      <motion.div
                        className="text-center py-8 text-muted-foreground"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                      >
                        All users have solved this problem!
                      </motion.div>
                    )}
                  </motion.div>
                </TabsContent>
              </AnimatePresence>
            </Tabs>
          </motion.div>
        </motion.div>
      </DialogContent>
    </Dialog>
  )
}
