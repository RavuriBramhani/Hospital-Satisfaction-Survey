import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';

const questions = [
  {
    id: 'medical_care',
    text: 'How would you rate the quality of medical care you received?',
    type: 'rating'
  },
  {
    id: 'staff_interaction',
    text: 'How satisfied were you with the staff\'s courtesy and helpfulness?',
    type: 'rating'
  },
  {
    id: 'cleanliness',
    text: 'How would you rate the cleanliness of the facilities?',
    type: 'rating'
  },
  {
    id: 'wait_time',
    text: 'How satisfied were you with the wait times?',
    type: 'rating'
  },
  {
    id: 'communication',
    text: 'How well did the staff communicate with you about your care?',
    type: 'rating'
  },
  {
    id: 'recommend',
    text: 'Would you recommend this hospital to friends and family?',
    type: 'boolean'
  },
  {
    id: 'feedback',
    text: 'Please share any additional feedback or suggestions:',
    type: 'text'
  }
];

function SurveyForm({ session }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!session?.user?.id) {
      toast.error('Please sign in to submit the survey');
      return;
    }

    try {
      setSubmitting(true);
      const { error } = await supabase
        .from('survey_responses')
        .insert([
          {
            user_id: session.user.id,
            answers: answers,
            created_at: new Date().toISOString()
          }
        ]);

      if (error) throw error;
      
      setSubmitted(true);
      toast.success('Survey submitted successfully!');
    } catch (error) {
      toast.error('Error submitting survey');
      console.error('Error:', error);
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="text-center py-8">
        <div className="text-green-600 text-5xl mb-4">✓</div>
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">Thank You!</h2>
        <p className="text-gray-600">Your feedback helps us improve our services.</p>
        <button
          onClick={() => {
            setSubmitted(false);
            setAnswers({});
          }}
          className="mt-6 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
        >
          Submit Another Response
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <h2 className="text-2xl font-semibold text-gray-900 mb-6">Patient Satisfaction Survey</h2>
      
      {questions.map((question) => (
        <div key={question.id} className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            {question.text}
          </label>
          
          {question.type === 'rating' && (
            <div className="flex space-x-4">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  type="button"
                  onClick={() => setAnswers({ ...answers, [question.id]: rating })}
                  className={`w-12 h-12 rounded-full ${
                    answers[question.id] === rating
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-indigo-50'
                  }`}
                >
                  {rating}
                </button>
              ))}
            </div>
          )}

          {question.type === 'boolean' && (
            <div className="flex space-x-4">
              {['Yes', 'No'].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setAnswers({ ...answers, [question.id]: option === 'Yes' })}
                  className={`px-4 py-2 rounded-lg ${
                    answers[question.id] === (option === 'Yes')
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-indigo-50'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          )}

          {question.type === 'text' && (
            <textarea
              value={answers[question.id] || ''}
              onChange={(e) => setAnswers({ ...answers, [question.id]: e.target.value })}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              rows={4}
            />
          )}
        </div>
      ))}

      <button
        type="submit"
        disabled={submitting}
        className="flex items-center justify-center w-full px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
      >
        <Send className="w-4 h-4 mr-2" />
        {submitting ? 'Submitting...' : 'Submit Survey'}
      </button>
    </form>
  );
}

export default SurveyForm;