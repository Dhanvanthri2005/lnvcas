/**
 * studentService.js
 * CRUD service for students and activity logs using Supabase.
 */
import { supabase } from './supabase'

export async function fetchStudents() {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function addStudent(student) {
  // Let Supabase generate the UUID — only pass id if explicitly provided
  const record = student.id
    ? student
    : { ...student, created_at: student.created_at || new Date().toISOString() }
  const { data, error } = await supabase.from('students').insert(record).select().single()
  if (error) throw error
  return data
}

export async function updateStudent(id, updates) {
  const { data, error } = await supabase
    .from('students')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

export async function deleteStudent(id) {
  const { error } = await supabase.from('students').delete().eq('id', id)
  if (error) throw error
}

export async function fetchActivityLogs() {
  const { data, error } = await supabase
    .from('activity_logs')
    .select('*')
    .order('timestamp', { ascending: false })
    .limit(200)
  if (error) throw error
  return data || []
}

export async function addActivityLog(log) {
  // Strip the local id — Supabase generates its own UUID
  const { id: _localId, ...record } = log
  const { error } = await supabase.from('activity_logs').insert(record)
  if (error) console.error('Failed to write activity log:', error)
}
