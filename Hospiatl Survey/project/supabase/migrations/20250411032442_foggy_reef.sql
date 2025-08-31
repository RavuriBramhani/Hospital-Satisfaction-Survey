/*
  # Initial Schema Setup for MediFeedback Portal

  1. New Tables
    - profiles
      - id (uuid, references auth.users)
      - full_name (text)
      - created_at (timestamp)
    - survey_responses
      - id (uuid)
      - user_id (uuid, references auth.users)
      - answers (jsonb)
      - created_at (timestamp)
    - appreciations
      - id (uuid)
      - user_id (uuid, references auth.users)
      - staff_name (text)
      - department (text)
      - message (text)
      - likes (integer)
      - created_at (timestamp)
    - community_posts
      - id (uuid)
      - user_id (uuid, references auth.users)
      - title (text)
      - content (text)
      - created_at (timestamp)
    - voice_feedback
      - id (uuid)
      - user_id (uuid, references auth.users)
      - transcription (text)
      - created_at (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated users
*/

-- Create profiles table
CREATE TABLE profiles (
  id uuid REFERENCES auth.users PRIMARY KEY,
  full_name text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

-- Create survey_responses table
CREATE TABLE survey_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  answers jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE survey_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert their own survey responses"
  ON survey_responses
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own survey responses"
  ON survey_responses
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Create appreciations table
CREATE TABLE appreciations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  staff_name text NOT NULL,
  department text NOT NULL,
  message text NOT NULL,
  likes integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE appreciations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view appreciations"
  ON appreciations
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert appreciations"
  ON appreciations
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create community_posts table
CREATE TABLE community_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view community posts"
  ON community_posts
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert community posts"
  ON community_posts
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Create voice_feedback table
CREATE TABLE voice_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users NOT NULL,
  transcription text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE voice_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert voice feedback"
  ON voice_feedback
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own voice feedback"
  ON voice_feedback
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);