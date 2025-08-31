import React, { useState, useEffect } from 'react';
import { MessageSquare, Heart } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';

function AppreciationBoard({ session }) {
  const [appreciations, setAppreciations] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [newStaffName, setNewStaffName] = useState('');
  const [newDepartment, setNewDepartment] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppreciations();
  }, []);

  async function fetchAppreciations() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('appreciations')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAppreciations(data || []);
    } catch (error) {
      toast.error('Error loading appreciations');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!newMessage || !newStaffName || !newDepartment) return;

    try {
      const { error } = await supabase
        .from('appreciations')
        .insert([
          {
            user_id: session.user.id,
            staff_name: newStaffName,
            department: newDepartment,
            message: newMessage,
            likes: 0
          }
        ]);

      if (error) throw error;
      
      toast.success('Appreciation posted successfully!');
      setNewMessage('');
      setNewStaffName('');
      setNewDepartment('');
      fetchAppreciations();
    } catch (error) {
      toast.error('Error posting appreciation');
      console.error('Error:', error);
    }
  };

  const handleLike = async (id) => {
    try {
      const { data: appreciation } = await supabase
        .from('appreciations')
        .select('likes')
        .eq('id', id)
        .single();

      const { error } = await supabase
        .from('appreciations')
        .update({ likes: (appreciation.likes || 0) + 1 })
        .eq('id', id);

      if (error) throw error;
      fetchAppreciations();
    } catch (error) {
      toast.error('Error updating likes');
      console.error('Error:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-gray-900 mb-6">Staff Appreciation Board</h2>

      <form onSubmit={handleSubmit} className="space-y-4 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-700">Staff Member Name</label>
          <input
            type="text"
            value={newStaffName}
            onChange={(e) => setNewStaffName(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            placeholder="Dr. John Doe"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Department</label>
          <input
            type="text"
            value={newDepartment}
            onChange={(e) => setNewDepartment(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            placeholder="Cardiology"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Your Message</label>
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
            rows={3}
            placeholder="Share your appreciation..."
          />
        </div>

        <button
          type="submit"
          className="flex items-center justify-center w-full px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
        >
          <MessageSquare className="w-4 h-4 mr-2" />
          Post Appreciation
        </button>
      </form>

      <div className="space-y-4">
        {appreciations.map((appreciation) => (
          <div key={appreciation.id} className="bg-white p-6 rounded-lg shadow border border-gray-100">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-medium text-gray-900">{appreciation.staff_name}</h3>
                <p className="text-sm text-gray-500">{appreciation.department}</p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(appreciation.created_at).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() => handleLike(appreciation.id)}
                className="flex items-center space-x-1 text-pink-600 hover:text-pink-700"
              >
                <Heart className="w-5 h-5" />
                <span>{appreciation.likes}</span>
              </button>
            </div>
            <p className="text-gray-700">{appreciation.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AppreciationBoard;