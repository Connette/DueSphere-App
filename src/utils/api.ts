import { projectId, publicAnonKey } from './supabase/info';
import { createClient } from '@supabase/supabase-js';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-5384d902`;

const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

// Get the current session/access token
export const getAccessToken = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.access_token || null;
};

// Sign up
export const signUp = async (email: string, password: string, name: string) => {
  const response = await fetch(`${API_BASE}/signup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${publicAnonKey}`
    },
    body: JSON.stringify({ email, password, name })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Sign up failed');
  }

  return data;
};

// Sign in
export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    throw new Error(error.message);
  }

  return {
    user: {
      id: data.user.id,
      email: data.user.email,
      name: data.user.user_metadata.name
    },
    accessToken: data.session.access_token
  };
};

// Sign out
export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(error.message);
  }
};

// Reset password
export const resetPassword = async (email: string, newPassword: string) => {
  const response = await fetch(`${API_BASE}/reset-password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${publicAnonKey}`
    },
    body: JSON.stringify({ email, newPassword })
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Password reset failed');
  }

  return data;
};

// Check if user has active session
export const checkSession = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.user) {
    return {
      user: {
        id: session.user.id,
        email: session.user.email || '',
        name: session.user.user_metadata.name || session.user.email?.split('@')[0] || 'User'
      },
      accessToken: session.access_token
    };
  }
  return null;
};

// Get assignments
export const getAssignments = async () => {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    console.error('No access token available when fetching assignments');
    throw new Error('Not authenticated');
  }

  console.log('Fetching assignments with token:', accessToken.substring(0, 20) + '...');
  console.log('API URL:', `${API_BASE}/assignments`);

  try {
    const response = await fetch(`${API_BASE}/assignments`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Error response from server:', response.status, errorText);
      let data;
      try {
        data = JSON.parse(errorText);
      } catch {
        data = { error: errorText };
      }
      throw new Error(data.error || 'Failed to fetch assignments');
    }

    const data = await response.json();
    console.log('Assignments fetched successfully:', data);

    // Ensure we always return an array and filter out any null/undefined values
    return Array.isArray(data.assignments) ? data.assignments.filter(a => a != null) : [];
  } catch (error) {
    console.error('Fetch error in getAssignments:', error);
    throw error;
  }
};

// Create assignment
export const createAssignment = async (assignment: any) => {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${API_BASE}/assignments`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    },
    body: JSON.stringify(assignment)
  });

  const data = await response.json();
  if (!response.ok) {
    console.error('Error creating assignment:', data.error);
    throw new Error(data.error || 'Failed to create assignment');
  }

  return data.assignment;
};

// Update assignment
export const updateAssignment = async (id: string, updates: any) => {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${API_BASE}/assignments/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${accessToken}`
    },
    body: JSON.stringify(updates)
  });

  const data = await response.json();
  if (!response.ok) {
    console.error('Error updating assignment:', data.error);
    throw new Error(data.error || 'Failed to update assignment');
  }

  return data.assignment;
};

// Delete assignment
export const deleteAssignment = async (id: string) => {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${API_BASE}/assignments/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  });

  const data = await response.json();
  if (!response.ok) {
    console.error('Error deleting assignment:', data.error);
    throw new Error(data.error || 'Failed to delete assignment');
  }

  return data;
};