import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';

const app = new Hono();

app.use('*', cors());
app.use('*', logger(console.log));

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Helper function to get KV store operations
const kvGet = async (key: string) => {
  try {
    const { data, error } = await supabase
      .from('kv_store_5384d902')
      .select('value')
      .eq('key', key)
      .single();
    
    if (error) {
      if (error.code === 'PGRST116') return null; // Not found
      if (error.message?.includes('does not exist') || error.message?.includes('schema cache')) {
        console.warn('Table kv_store_5384d902 does not exist. Database storage is unavailable.');
        return null;
      }
      throw error;
    }
    
    return data?.value;
  } catch (error) {
    console.error('Error in kvGet:', error);
    return null;
  }
};

const kvSet = async (key: string, value: any) => {
  try {
    const { error } = await supabase
      .from('kv_store_5384d902')
      .upsert({ key, value, updated_at: new Date().toISOString() });
    
    if (error) {
      if (error.message?.includes('does not exist') || error.message?.includes('schema cache')) {
        console.warn('Table kv_store_5384d902 does not exist. Data will not be persisted.');
        return;
      }
      throw error;
    }
  } catch (error) {
    console.error('Error in kvSet:', error);
  }
};

const kvDel = async (key: string) => {
  try {
    const { error } = await supabase
      .from('kv_store_5384d902')
      .delete()
      .eq('key', key);
    
    if (error) {
      if (error.message?.includes('does not exist') || error.message?.includes('schema cache')) {
        console.warn('Table kv_store_5384d902 does not exist. Delete operation skipped.');
        return;
      }
      throw error;
    }
  } catch (error) {
    console.error('Error in kvDel:', error);
  }
};

const kvGetByPrefix = async (prefix: string) => {
  try {
    const { data, error } = await supabase
      .from('kv_store_5384d902')
      .select('key, value')
      .like('key', `${prefix}%`);
    
    if (error) {
      if (error.message?.includes('does not exist') || error.message?.includes('schema cache')) {
        console.warn('Table kv_store_5384d902 does not exist. Returning empty array.');
        return [];
      }
      throw error;
    }
    
    return data || [];
  } catch (error) {
    console.error('Error in kvGetByPrefix:', error);
    return [];
  }
};

// Sign up route
app.post('/make-server-5384d902/signup', async (c) => {
  try {
    const { email, password, name } = await c.req.json();

    if (!email || !password || !name) {
      return c.json({ error: 'Email, password, and name are required' }, 400);
    }

    // Check if email already exists
    const { data: existingUsers, error: checkError } = await supabase.auth.admin.listUsers();
    if (checkError) {
      console.error('Error checking existing users:', checkError);
    } else if (existingUsers) {
      const emailExists = existingUsers.users.some(user => user.email === email);
      if (emailExists) {
        return c.json({ error: 'This email is already registered. Please use a different email or sign in.' }, 400);
      }
      
      const nameExists = existingUsers.users.some(user => user.user_metadata.name === name);
      if (nameExists) {
        return c.json({ error: 'This username is already taken. Please choose a different name.' }, 400);
      }
    }

    // Create user with Supabase Auth
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.error('Sign up error:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ 
      user: {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata.name
      }
    });
  } catch (error) {
    console.error('Sign up error:', error);
    return c.json({ error: 'Failed to sign up user' }, 500);
  }
});

// Reset password route
app.post('/make-server-5384d902/reset-password', async (c) => {
  try {
    const { email, newPassword } = await c.req.json();

    if (!email || !newPassword) {
      return c.json({ error: 'Email and new password are required' }, 400);
    }

    // Find user by email
    const { data: existingUsers, error: checkError } = await supabase.auth.admin.listUsers();
    if (checkError) {
      console.error('Error checking existing users:', checkError);
      return c.json({ error: 'Failed to verify user' }, 500);
    }

    const user = existingUsers?.users.find(u => u.email === email);
    if (!user) {
      return c.json({ error: 'No account found with this email address.' }, 404);
    }

    // Update password
    const { error } = await supabase.auth.admin.updateUserById(user.id, {
      password: newPassword
    });

    if (error) {
      console.error('Password reset error:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    return c.json({ error: 'Failed to reset password' }, 500);
  }
});

// Get user assignments
app.get('/make-server-5384d902/assignments', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      console.error('No access token provided');
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user) {
      console.error('Auth error while fetching assignments:', authError);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // Get assignments for this user using email as identifier
    const userEmail = user.email;
    if (!userEmail) {
      console.error('User email is undefined for user:', user.id);
      return c.json({ error: 'User email not found' }, 400);
    }

    console.log('Fetching assignments for user email:', userEmail);
    const assignments = await kvGetByPrefix(`assignments:${userEmail}:`);
    console.log('Found', assignments.length, 'assignment records in database for', userEmail);
    
    // Log each assignment for debugging
    assignments.forEach((item, index) => {
      console.log(`Assignment ${index + 1}:`, {
        key: item.key,
        hasValue: !!item.value,
        subject: item.value?.subject,
        title: item.value?.title,
        dueDate: item.value?.dueDate
      });
    });
    
    return c.json({ 
      assignments: assignments.map(item => item.value)
    });
  } catch (error) {
    console.error('Error fetching assignments:', error);
    return c.json({ error: `Failed to fetch assignments: ${error.message}` }, 500);
  }
});

// Create assignment
app.post('/make-server-5384d902/assignments', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      console.error('No access token provided for creating assignment');
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user) {
      console.error('Auth error while creating assignment:', authError);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const assignment = await c.req.json();
    const assignmentId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const userEmail = user.email;

    if (!userEmail) {
      console.error('User email is undefined for user:', user.id);
      return c.json({ error: 'User email not found' }, 400);
    }

    const assignmentData = {
      ...assignment,
      id: assignmentId,
      userId: userEmail
    };

    console.log('Creating assignment for user:', userEmail, 'with ID:', assignmentId);
    await kvSet(`assignments:${userEmail}:${assignmentId}`, assignmentData);

    return c.json({ assignment: assignmentData });
  } catch (error) {
    console.error('Error creating assignment:', error);
    return c.json({ error: `Failed to create assignment: ${error.message}` }, 500);
  }
});

// Update assignment
app.put('/make-server-5384d902/assignments/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      console.error('No access token provided for updating assignment');
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user) {
      console.error('Auth error while updating assignment:', authError);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const assignmentId = c.req.param('id');
    const updates = await c.req.json();
    const userEmail = user.email;

    if (!userEmail) {
      console.error('User email is undefined for user:', user.id);
      return c.json({ error: 'User email not found' }, 400);
    }

    const key = `assignments:${userEmail}:${assignmentId}`;

    const existing = await kvGet(key);
    if (!existing) {
      console.error('Assignment not found:', key);
      return c.json({ error: 'Assignment not found' }, 404);
    }

    const updatedAssignment = {
      ...existing,
      ...updates
    };

    await kvSet(key, updatedAssignment);

    return c.json({ assignment: updatedAssignment });
  } catch (error) {
    console.error('Error updating assignment:', error);
    return c.json({ error: `Failed to update assignment: ${error.message}` }, 500);
  }
});

// Delete assignment
app.delete('/make-server-5384d902/assignments/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    if (!accessToken) {
      console.error('No access token provided for deleting assignment');
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (authError || !user) {
      console.error('Auth error while deleting assignment:', authError);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const assignmentId = c.req.param('id');
    const userEmail = user.email;

    if (!userEmail) {
      console.error('User email is undefined for user:', user.id);
      return c.json({ error: 'User email not found' }, 400);
    }

    const key = `assignments:${userEmail}:${assignmentId}`;

    console.log('Deleting assignment:', key);
    await kvDel(key);

    return c.json({ success: true });
  } catch (error) {
    console.error('Error deleting assignment:', error);
    return c.json({ error: `Failed to delete assignment: ${error.message}` }, 500);
  }
});

Deno.serve(app.fetch);