import React, { useState, useEffect } from 'react';
import { Heart, MessageSquare, Star, ThumbsUp, Users, Volume, LogIn, LogOut, User } from 'lucide-react';
import { Toaster, toast } from 'react-hot-toast';
import { supabase } from './lib/supabase';
import SurveyForm from './components/SurveyForm';
import AppreciationBoard from './components/AppreciationBoard';
import PatientCommunity from './components/PatientCommunity';
import VoiceFeedback from './components/VoiceFeedback';
import ProfilePage from './components/ProfilePage';
import AuthModal from './components/AuthModal';

function App() {
  const [activeTab, setActiveTab] = useState('survey');
  const [session, setSession] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error('Error signing out');
    } else {
      toast.success('Signed out successfully');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 to-blue-50">
      <Toaster position="top-right" />
      <nav className="bg-teal-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Heart className="h-8 w-8 text-white" />
              <span className="ml-2 text-xl font-semibold text-white">MediFeedback Portal</span>
            </div>
            <div className="flex items-center space-x-4">
              {session && (
                <button
                  onClick={() => setActiveTab('profile')}
                  className="flex items-center px-4 py-2 text-sm font-medium text-white hover:text-teal-200"
                >
                  <User className="w-4 h-4 mr-2" />
                  Profile
                </button>
              )}
              {session ? (
                <button
                  onClick={handleSignOut}
                  className="flex items-center px-4 py-2 text-sm font-medium text-white hover:text-teal-200"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </button>
              ) : (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="flex items-center px-4 py-2 text-sm font-medium text-teal-700 bg-white rounded-md hover:bg-teal-50"
                >
                  <LogIn className="w-4 h-4 mr-2" />
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {session ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex space-x-4 mb-8 overflow-x-auto">
            <TabButton
              active={activeTab === 'survey'}
              onClick={() => setActiveTab('survey')}
              icon={<Star className="w-5 h-5" />}
              text="Survey"
            />
            <TabButton
              active={activeTab === 'appreciation'}
              onClick={() => setActiveTab('appreciation')}
              icon={<ThumbsUp className="w-5 h-5" />}
              text="Appreciation Board"
            />
            <TabButton
              active={activeTab === 'community'}
              onClick={() => setActiveTab('community')}
              icon={<Users className="w-5 h-5" />}
              text="Patient Community"
            />
            <TabButton
              active={activeTab === 'voice'}
              onClick={() => setActiveTab('voice')}
              icon={<Volume className="w-5 h-5" />}
              text="Voice Feedback"
            />
          </div>

          <div className="bg-white rounded-lg shadow-xl p-6">
            {activeTab === 'survey' && <SurveyForm session={session} />}
            {activeTab === 'appreciation' && <AppreciationBoard session={session} />}
            {activeTab === 'community' && <PatientCommunity session={session} />}
            {activeTab === 'voice' && <VoiceFeedback session={session} />}
            {activeTab === 'profile' && <ProfilePage session={session} />}
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="max-w-3xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
            <div className="text-center">
              <h2 className="text-4xl font-bold text-teal-900 mb-6">
                Welcome to MediFeedback Portal
              </h2>
              <p className="text-xl text-teal-700 mb-8">
                Your voice matters in improving healthcare. Join our community to share your experiences,
                appreciate our healthcare heroes, and help us enhance patient care through your valuable feedback.
              </p>
              <button
                onClick={() => setShowAuthModal(true)}
                className="inline-flex items-center px-8 py-4 text-lg font-medium text-white bg-teal-600 rounded-lg hover:bg-teal-700 transition-colors shadow-lg"
              >
                <LogIn className="w-6 h-6 mr-2" />
                Get Started
              </button>
            </div>
          </div>
        </div>
      )}

      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
    </div>
  );
}

function TabButton({ active, onClick, icon, text }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
        active
          ? 'bg-teal-600 text-white'
          : 'bg-white text-teal-600 hover:bg-teal-50'
      }`}
    >
      {icon}
      <span className="ml-2 whitespace-nowrap">{text}</span>
    </button>
  );
}

export default App;