import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import { HomePage } from './components/HomePage';
import { SurveyPage } from './components/SurveyPage';
import { MoodPage } from './components/MoodPage';
import { ProjectsPage } from './components/ProjectsPage';
import { LearningPage } from './components/LearningPage';
import { NotesPage } from './components/NotesPage';
import { SettingsPage } from './components/SettingsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: HomePage },
      { path: 'survey', Component: SurveyPage },
      { path: 'mood', Component: MoodPage },
      { path: 'projects', Component: ProjectsPage },
      { path: 'learning', Component: LearningPage },
      { path: 'notes', Component: NotesPage },
      { path: 'settings', Component: SettingsPage },
    ],
  },
]);
