export interface ProjectWithRelations {
  id: string
  name: string
  type: string
  description: string
  startDate: string | null
  endDate: string | null
  status: string
  budget: number | null
  progress: number
  createdAt: string
  updatedAt: string
  phases: PhaseData[]
  tasks: TaskData[]
  milestones: MilestoneData[]
  goals: GoalData[]
}

export interface PhaseData {
  id: string
  name: string
  order: number
  startDate: string | null
  endDate: string | null
  status: string
  projectId: string
  tasks: TaskData[]
}

export interface TaskData {
  id: string
  name: string
  description: string
  startDate: string | null
  endDate: string | null
  duration: number
  status: string
  assignee: string
  priority: string
  isCritical: boolean
  progress: number
  order: number
  projectId: string
  phaseId: string | null
}

export interface MilestoneData {
  id: string
  name: string
  date: string
  status: string
  projectId: string
}

export interface GoalData {
  id: string
  name: string
  description: string
  targetValue: number
  currentValue: number
  unit: string
  dueDate: string | null
  status: string
  projectId: string | null
}

export interface AIDraftData {
  id: string
  prompt: string
  summary: string
  result: string
  status: string
  projectId: string | null
  createdAt: string
}

export interface AIPlanResult {
  projectName: string
  projectType: string
  description: string
  estimatedDuration: string
  phases: AIPlanPhase[]
  milestones: AIPlanMilestone[]
  risks: string[]
  summary: string
}

export interface AIPlanPhase {
  name: string
  duration: number
  tasks: AIPlanTask[]
}

export interface AIPlanTask {
  name: string
  duration: number
  priority: string
  isCritical: boolean
  dependencies: string[]
}

export interface AIPlanMilestone {
  name: string
  afterPhase: string
}

export type ProjectStatus = 'planning' | 'active' | 'on_hold' | 'completed' | 'cancelled'
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'blocked'
export type Priority = 'low' | 'medium' | 'high' | 'critical'
export type GoalStatus = 'active' | 'achieved' | 'at_risk' | 'missed'
