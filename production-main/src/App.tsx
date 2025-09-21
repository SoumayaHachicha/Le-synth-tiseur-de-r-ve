import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Box, Tabs, Tab } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, History } from 'lucide-react';
import Auth from './components/Auth';
import Header from './components/Header';
import DreamRecorder from './components/DreamRecorder';
import DreamHistory from './components/DreamHistory';
import './App.css';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`main-tabpanel-${index}`}
      aria-labelledby={`main-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

function AppContent() {
  const { currentUser } = useAuth();
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <div className="App">
      {currentUser ? (
        <>
          <Header />
          <main className="main-content">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Box sx={{ 
                maxWidth: 1200, 
                mx: 'auto', 
                mb: 4,
                background: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(20px)',
                borderRadius: 3,
                border: '1px solid rgba(255, 255, 255, 0.2)',
                overflow: 'hidden'
              }}>
                <Tabs
                  value={tabValue}
                  onChange={handleTabChange}
                  variant="fullWidth"
                  sx={{
                    background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(236, 72, 153, 0.1) 100%)',
                    '& .MuiTab-root': {
                      color: 'rgba(255, 255, 255, 0.8)',
                      fontSize: '1.1rem',
                      fontWeight: 600,
                      textTransform: 'none',
                      minHeight: 64,
                      '&.Mui-selected': {
                        color: 'white',
                        background: 'rgba(255, 255, 255, 0.1)'
                      }
                    },
                    '& .MuiTabs-indicator': {
                      background: 'linear-gradient(135deg, #6366f1 0%, #ec4899 100%)',
                      height: 3
                    }
                  }}
                >
                  <Tab 
                    icon={<Mic size={20} />} 
                    label="Enregistrer un rêve" 
                    iconPosition="start"
                  />
                  <Tab 
                    icon={<History size={20} />} 
                    label="Mon rêve" 
                    iconPosition="start"
                  />
                </Tabs>
              </Box>

              <AnimatePresence mode="wait">
                <motion.div
                  key={tabValue}
                  initial={{ opacity: 0, x: tabValue === 0 ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: tabValue === 0 ? 20 : -20 }}
                  transition={{ duration: 0.3 }}
                >
                  <TabPanel value={tabValue} index={0}>
                    <DreamRecorder />
                  </TabPanel>
                  <TabPanel value={tabValue} index={1}>
                    <DreamHistory />
                  </TabPanel>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </main>
        </>
      ) : (
        <Auth />
      )}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
