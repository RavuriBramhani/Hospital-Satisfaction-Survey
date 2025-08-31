import React, { useState, useEffect } from 'react';
import { Mic, StopCircle, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { toast } from 'react-hot-toast';

function VoiceFeedback({ session }) {
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [audioChunks, setAudioChunks] = useState([]);
  const [transcript, setTranscript] = useState('');
  const [feedbackHistory, setFeedbackHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFeedbackHistory();
  }, [session]);

  const loadFeedbackHistory = async () => {
    try {
      const { data, error } = await supabase
        .from('voice_feedback')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setFeedbackHistory(data || []);
    } catch (error) {
      toast.error('Error loading feedback history');
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunks.push(e.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        await processAudio(audioBlob);
      };

      setAudioChunks(chunks);
      setMediaRecorder(recorder);
      recorder.start();
      setIsRecording(true);
      toast.success('Recording started');
    } catch (error) {
      toast.error('Error accessing microphone');
      console.error('Error:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && isRecording) {
      mediaRecorder.stop();
      setIsRecording(false);
      mediaRecorder.stream.getTracks().forEach(track => track.stop());
    }
  };

  const processAudio = async (audioBlob) => {
    try {
      // Convert audio to base64
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      reader.onloadend = async () => {
        const base64Audio = reader.result.split(',')[1];

        // Use browser's Speech Recognition API for transcription
        const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
        recognition.continuous = true;
        recognition.interimResults = false;

        recognition.onresult = async (event) => {
          const transcriptText = event.results[0][0].transcript;
          setTranscript(transcriptText);

          // Save to database
          const { error } = await supabase
            .from('voice_feedback')
            .insert([
              {
                user_id: session.user.id,
                transcription: transcriptText
              }
            ]);

          if (error) throw error;
          toast.success('Feedback saved successfully');
          loadFeedbackHistory();
        };

        recognition.onerror = (event) => {
          toast.error('Error transcribing audio');
          console.error('Recognition error:', event.error);
        };

        // Start recognition with the recorded audio
        recognition.start();
      };
    } catch (error) {
      toast.error('Error processing audio');
      console.error('Error:', error);
    }
  };

  const deleteFeedback = async (id) => {
    try {
      const { error } = await supabase
        .from('voice_feedback')
        .delete()
        .eq('id', id);

      if (error) throw error;
      toast.success('Feedback deleted successfully');
      loadFeedbackHistory();
    } catch (error) {
      toast.error('Error deleting feedback');
      console.error('Error:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-teal-900 mb-6">Voice Feedback</h2>

      <div className="text-center py-8">
        <div className="mb-8">
          <p className="text-teal-700 mb-4">
            Click the microphone button and speak your feedback. This is especially helpful if you find it difficult to type.
          </p>
          <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-colors ${
              isRecording
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-teal-600 hover:bg-teal-700'
            } text-white`}
          >
            {isRecording ? (
              <StopCircle className="w-8 h-8" />
            ) : (
              <Mic className="w-8 h-8" />
            )}
          </button>
        </div>

        {transcript && (
          <div className="bg-teal-50 p-6 rounded-lg mb-8">
            <h3 className="text-lg font-medium text-teal-900 mb-2">Current Transcription</h3>
            <p className="text-teal-700">{transcript}</p>
          </div>
        )}

        {feedbackHistory.length > 0 && (
          <div className="border-t border-teal-100 pt-8">
            <h3 className="text-lg font-medium text-teal-900 mb-4">Your Feedback History</h3>
            <div className="space-y-4">
              {feedbackHistory.map((feedback) => (
                <div key={feedback.id} className="bg-white p-4 rounded-lg shadow border border-teal-100">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="text-teal-700">{feedback.transcription}</p>
                      <p className="text-sm text-teal-500 mt-1">
                        {new Date(feedback.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <button
                      onClick={() => deleteFeedback(feedback.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default VoiceFeedback;