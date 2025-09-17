"use client"

import { useState, useEffect, useCallback } from "react"
import { apiClient, type Question, type User, type Stats, type QuestionDetail, ApiError } from "@/lib/api"

export function useQuestions() {
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchQuestions = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await apiClient.getQuestions(`?_t=${Date.now()}`)
      setQuestions(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to fetch questions")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchQuestions()
  }, [fetchQuestions])

  return { questions, loading, error, refetch: fetchQuestions }
}

export function useUsers() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await apiClient.getUsers(`?_t=${Date.now()}`)
      setUsers(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to fetch users")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  return { users, loading, error, refetch: fetchUsers }
}

export function useStats() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await apiClient.getStats(`?_t=${Date.now()}`)
      setStats(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to fetch stats")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  return { stats, loading, error, refetch: fetchStats }
}

export function useQuestionDetail(slug: string | null) {
  const [questionDetail, setQuestionDetail] = useState<QuestionDetail | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) {
      setQuestionDetail(null)
      setLoading(false)
      setError(null)
      return
    }

    const fetchQuestionDetail = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await apiClient.getQuestionDetail(slug)
        setQuestionDetail(data)
      } catch (err) {
        setError(err instanceof ApiError ? err.message : "Failed to fetch question details")
      } finally {
        setLoading(false)
      }
    }

    fetchQuestionDetail()
  }, [slug])

  return { questionDetail, loading, error }
}

export function useRefreshData() {
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setRefreshing(true)
      setError(null)
      await apiClient.refreshData()
      return true
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to refresh data")
      return false
    } finally {
      setRefreshing(false)
    }
  }, [])

  return { refresh, refreshing, error }
}
