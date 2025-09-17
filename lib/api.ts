export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

export interface Question {
  id: number
  name: string
  slug: string
  solved: number
  total: number
}

export interface User {
  username: string
  phone_number: string
  solved_questions: string[]
}

export interface Stats {
  total_users: number
  total_questions: number
  total_solutions: number
  average_solutions_per_user: number
  max_solutions_by_user: number
  min_solutions_by_user: number
  question_difficulty_distribution: {
    easy: number
    medium: number
    hard: number
  }
}

export interface QuestionDetail {
  id: number
  name: string
  slug: string
  solved_users: User[]
  unsolved_users: User[]
}

export interface RefreshResponse {
  message: string
  users_loaded: number
  questions_loaded: number
  data_fetched: boolean
}

export interface ApiError {
  message: string
  status?: number
}

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string = API_BASE) {
    this.baseUrl = baseUrl
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`

    try {
      const response = await fetch(url, {
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-cache, no-store, must-revalidate",
          Pragma: "no-cache",
          Expires: "0",
          ...options.headers,
        },
        ...options,
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new ApiError({
          message: errorText || `HTTP error! status: ${response.status}`,
          status: response.status,
        })
      }

      return await response.json()
    } catch (error) {
      if (error instanceof ApiError) {
        throw error
      }

      // Network or other errors
      throw new ApiError({
        message: error instanceof Error ? error.message : "An unknown error occurred",
      })
    }
  }

  async getQuestions(queryString?: string): Promise<Question[]> {
    return this.request<Question[]>(`/questions${queryString || ""}`)
  }

  async getQuestionDetail(slug: string): Promise<QuestionDetail> {
    return this.request<QuestionDetail>(`/question/${slug}`)
  }

  async getUsers(queryString?: string): Promise<User[]> {
    return this.request<User[]>(`/users${queryString || ""}`)
  }

  async getUserDetail(username: string): Promise<User> {
    return this.request<User>(`/user/${username}`)
  }

  async getStats(queryString?: string): Promise<Stats> {
    return this.request<Stats>(`/stats${queryString || ""}`)
  }

  async refreshData(): Promise<RefreshResponse> {
    return this.request<RefreshResponse>("/refresh", {
      method: "POST",
    })
  }

  async search(query: string, type: "all" | "users" | "questions" = "all") {
    const searchParams = new URLSearchParams()
    searchParams.append("q", query)
    searchParams.append("type", type)

    return this.request(`/search?${searchParams.toString()}`)
  }

  async getLeaderboard(limit = 10) {
    return this.request(`/leaderboard?limit=${limit}`)
  }

  async healthCheck(): Promise<{ status: string; users_count: number; questions_count: number }> {
    return this.request("/health")
  }
}

export class ApiError extends Error {
  status?: number

  constructor({ message, status }: { message: string; status?: number }) {
    super(message)
    this.name = "ApiError"
    this.status = status
  }
}

export const apiClient = new ApiClient()
